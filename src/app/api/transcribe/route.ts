import { NextRequest, NextResponse } from 'next/server'
import { convertToWav, readWavAsBase64, cleanupTempDir, detectAudioFormat, splitWavIntoChunks, cleanupChunkDir } from '@/lib/audio-converter'

export const maxDuration = 300

// Maximum duration per transcription chunk (API limit is 30 seconds for ASR)
const MAX_CHUNK_DURATION_SEC = 25

export async function POST(request: NextRequest) {
  let conversionTempDir: string | null = null
  let activeChunkDir: string | null = null
  let zaiInstance: any = null

  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File | null
    const fileName = formData.get('fileName') as string | null

    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json(
        { success: false, error: 'Aucun fichier audio fourni ou fichier vide.' },
        { status: 400 }
      )
    }

    const MAX_SIZE = 100 * 1024 * 1024
    if (audioFile.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: `Fichier trop volumineux (${(audioFile.size / 1024 / 1024).toFixed(1)}MB). Maximum : 100MB.` },
        { status: 400 }
      )
    }

    const detectedFormat = detectAudioFormat(audioFile.type, fileName)
    console.log(`[Transcribe] Received: ${fileName || 'audio'}, size: ${(audioFile.size / 1024).toFixed(1)}KB, mime: ${audioFile.type}, format: ${detectedFormat}`)

    // Step 1: Convert audio to WAV mono 16kHz
    const arrayBuffer = await audioFile.arrayBuffer()
    const inputBuffer = Buffer.from(arrayBuffer)
    console.log(`[Transcribe] Starting FFmpeg conversion to WAV mono 16kHz...`)

    let audioDuration = 0
    let wavPath = ''

    try {
      const conversionResult = await convertToWav(inputBuffer, audioFile.type, fileName)
      audioDuration = conversionResult.duration
      wavPath = conversionResult.wavPath
      conversionTempDir = conversionResult.tempDir
      console.log(`[Transcribe] Conversion done. Duration: ${audioDuration}s, WAV size: ${(conversionResult.wavSize / 1024).toFixed(1)}KB`)
    } catch (conversionError: any) {
      console.error('[Transcribe] Audio conversion error:', conversionError.message)
      if (conversionTempDir) { await cleanupTempDir(conversionTempDir); conversionTempDir = null }
      return NextResponse.json(
        { success: false, error: `Impossible de convertir l'audio (format: ${detectedFormat}). ${conversionError.message}` },
        { status: 400 }
      )
    }

    // Step 2: Transcribe using LLM directly with audio input
    // The ASR API returns Chinese/Arabic for French audio, so we use the LLM
    // chat API which can process audio directly and transcribe accurately.
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    zaiInstance = await ZAI.create()

    let transcribedText = ''
    let usedMethod = 'unknown'

    try {
      // ── Strategy 1: Use LLM Vision API with audio file_url ──
      // Modern LLMs can directly process audio and transcribe it.
      // This is much more reliable than the ASR API for French.
      console.log(`[Transcribe] Attempting LLM direct transcription with audio input...`)

      const base64Audio = await readWavAsBase64(wavPath)
      const audioDataUrl = `data:audio/wav;base64,${base64Audio}`

      // For short audio: send entire file
      // For long audio: split into chunks
      if (audioDuration <= MAX_CHUNK_DURATION_SEC) {
        console.log(`[Transcribe] Audio is ${audioDuration}s, sending to LLM directly...`)

        const llmResponse = await zaiInstance.chat.completions.createVision({
          model: 'gpt-4o-audio-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Transcris intégralement cet audio en français. L'audio est en français — transcris EXACTEMENT ce qui est dit, mot par mot. Ajoute la ponctuation appropriée. Ne rajoute aucun mot, ne supprime aucun mot. Contexte : expertise topographique, foncière et judiciaire au Bénin (vocabulaire technique possible : SIG, télédétection, bornage, parcelle, titre foncier, géomètre, topographe, cadastre, etc.). Retourne UNIQUEMENT la transcription, aucun commentaire.`
                },
                {
                  type: 'file_url',
                  file_url: { url: audioDataUrl }
                }
              ]
            }
          ],
          thinking: { type: 'disabled' },
          temperature: 0.0
        })

        transcribedText = llmResponse.choices?.[0]?.message?.content || ''
        usedMethod = 'llm-vision'

        // If the LLM vision API returned empty or very short text, try ASR fallback
        if (!transcribedText || transcribedText.trim().length < 3) {
          console.log(`[Transcribe] LLM vision returned empty/short, trying ASR fallback...`)
          const asrResponse = await zaiInstance.audio.asr.create({
            file_base64: base64Audio,
            format: 'wav',
            language: 'fr'
          })
          const asrText = asrResponse.text || ''
          if (asrText.trim().length > transcribedText.trim().length) {
            transcribedText = asrText
            usedMethod = 'asr-fallback'
          }
        }

        await cleanupTempDir(conversionTempDir!)
        conversionTempDir = null

        console.log(`[Transcribe] Result via ${usedMethod} (${transcribedText.length} chars): "${transcribedText.substring(0, 500)}..."`)

      } else {
        // ── Long audio: split into chunks and transcribe each with LLM ──
        console.log(`[Transcribe] Audio is ${audioDuration}s, splitting into ${MAX_CHUNK_DURATION_SEC}s chunks...`)

        let chunkPaths: string[] = []
        try {
          const chunkResult = await splitWavIntoChunks(wavPath, MAX_CHUNK_DURATION_SEC)
          chunkPaths = chunkResult.chunkPaths
          activeChunkDir = chunkResult.chunkDir
        } catch (splitError: any) {
          console.error('[Transcribe] Split error:', splitError.message)
          await cleanupTempDir(conversionTempDir!)
          conversionTempDir = null
          throw new Error(`Impossible de découper l'audio (${audioDuration}s). Erreur: ${splitError.message}`)
        }

        await cleanupTempDir(conversionTempDir!)
        conversionTempDir = null

        console.log(`[Transcribe] Split into ${chunkPaths.length} chunks. Transcribing each with LLM...`)

        const chunkTexts: string[] = []
        for (let i = 0; i < chunkPaths.length; i++) {
          console.log(`[Transcribe] Transcribing chunk ${i + 1}/${chunkPaths.length}...`)
          try {
            const chunkBase64 = await readWavAsBase64(chunkPaths[i])
            const chunkDataUrl = `data:audio/wav;base64,${chunkBase64}`

            // Try LLM vision first for each chunk
            let chunkText = ''
            try {
              const chunkLlmResponse = await zaiInstance.chat.completions.createVision({
                model: 'gpt-4o-audio-preview',
                messages: [
                  {
                    role: 'user',
                    content: [
                      {
                        type: 'text',
                        text: `Transcris intégralement cet audio en français. Transcris EXACTEMENT ce qui est dit, mot par mot. Ajoute la ponctuation. Ne rajoute aucun mot. Contexte : expertise topographique et foncière au Bénin. Retourne UNIQUEMENT la transcription.`
                      },
                      {
                        type: 'file_url',
                        file_url: { url: chunkDataUrl }
                      }
                    ]
                  }
                ],
                thinking: { type: 'disabled' },
                temperature: 0.0
              })
              chunkText = chunkLlmResponse.choices?.[0]?.message?.content || ''
            } catch (visionErr: any) {
              console.warn(`[Transcribe] LLM vision failed for chunk ${i + 1}: ${visionErr.message}, trying ASR...`)
            }

            // Fallback to ASR if LLM vision failed or returned empty
            if (!chunkText || chunkText.trim().length < 3) {
              const asrResponse = await zaiInstance.audio.asr.create({
                file_base64: chunkBase64,
                format: 'wav',
                language: 'fr'
              })
              chunkText = asrResponse.text || ''
            }

            if (chunkText.trim()) {
              chunkTexts.push(chunkText.trim())
            }
            console.log(`[Transcribe] Chunk ${i + 1}/${chunkPaths.length} OK (${chunkText.length} chars): "${chunkText.substring(0, 200)}..."`)
          } catch (chunkErr: any) {
            console.error(`[Transcribe] Chunk ${i + 1} failed: ${chunkErr.message}`)
          }
        }

        if (activeChunkDir) {
          await cleanupChunkDir(activeChunkDir)
          activeChunkDir = null
        }

        transcribedText = mergeChunkTexts(chunkTexts)
        usedMethod = 'llm-vision-chunked'
        console.log(`[Transcribe] Combined from ${chunkTexts.length} chunks (${transcribedText.length} chars): "${transcribedText.substring(0, 500)}..."`)
      }

    } catch (transcriptionError: any) {
      console.error('[Transcribe] Primary transcription error:', transcriptionError.message)

      // ── Strategy 2: Fallback to ASR API + LLM correction ──
      console.log(`[Transcribe] Falling back to ASR + LLM correction pipeline...`)

      try {
        let rawAsrText = ''
        const base64Audio = await readWavAsBase64(wavPath)

        if (audioDuration <= MAX_CHUNK_DURATION_SEC) {
          const asrResponse = await zaiInstance.audio.asr.create({
            file_base64: base64Audio,
            format: 'wav',
            language: 'fr'
          })
          rawAsrText = asrResponse.text || ''
        } else {
          let chunkPaths: string[] = []
          try {
            const chunkResult = await splitWavIntoChunks(wavPath, MAX_CHUNK_DURATION_SEC)
            chunkPaths = chunkResult.chunkPaths
            activeChunkDir = chunkResult.chunkDir
          } catch (splitError: any) {
            throw new Error(`Impossible de découper l'audio: ${splitError.message}`)
          }

          const chunkTexts: string[] = []
          for (let i = 0; i < chunkPaths.length; i++) {
            try {
              const chunkBase64 = await readWavAsBase64(chunkPaths[i])
              const asrResponse = await zaiInstance.audio.asr.create({
                file_base64: chunkBase64,
                format: 'wav',
                language: 'fr'
              })
              const chunkText = asrResponse.text || ''
              if (chunkText.trim()) chunkTexts.push(chunkText.trim())
            } catch (chunkErr: any) {
              console.error(`[Transcribe] ASR chunk ${i + 1} failed: ${chunkErr.message}`)
            }
          }

          if (activeChunkDir) { await cleanupChunkDir(activeChunkDir); activeChunkDir = null }
          rawAsrText = mergeChunkTexts(chunkTexts)
        }

        // LLM correction of ASR text
        const chineseCharCount = (rawAsrText.match(/[\u4e00-\u9fff]/g) || []).length
        const isChinese = chineseCharCount > rawAsrText.length * 0.3
        const isArabic = (rawAsrText.match(/[\u0600-\u06ff]/g) || []).length > rawAsrText.length * 0.2

        console.log(`[Transcribe] ASR fallback: chinese=${isChinese}, arabic=${isArabic}, text: "${rawAsrText.substring(0, 200)}..."`)

        const correctionPrompt = isChinese || isArabic
          ? `L'audio était en FRANÇAIS mais le système a produit du texte en ${isChinese ? 'chinois' : 'arabe'}. Reconstitue le français original. Contexte : expertise topographique/foncière au Bénin. Retourne UNIQUEMENT le texte français.`
          : `Corrige les erreurs ASR de ce texte français. Contexte : expertise topographique/foncière au Bénin (SIG, télédétection, bornage, parcelle, géomètre, cadastre...). Corrige les erreurs phonétiques, ajoute ponctuation. Ne pas reformuler. Retourne UNIQUEMENT le texte corrigé.`

        const correctionResponse = await zaiInstance.chat.completions.create({
          messages: [
            { role: 'system', content: correctionPrompt },
            { role: 'user', content: rawAsrText }
          ],
          thinking: { type: 'disabled' },
          temperature: 0.1
        })

        transcribedText = correctionResponse.choices?.[0]?.message?.content || rawAsrText
        usedMethod = 'asr-llm-correction'

      } catch (fallbackError: any) {
        console.error('[Transcribe] Fallback also failed:', fallbackError.message)
        zaiInstance = null
        if (conversionTempDir) { await cleanupTempDir(conversionTempDir); conversionTempDir = null }
        if (activeChunkDir) { await cleanupChunkDir(activeChunkDir); activeChunkDir = null }
        return NextResponse.json(
          { success: false, error: `Erreur de transcription: ${transcriptionError.message}. Le fallback a aussi échoué: ${fallbackError.message}` },
          { status: 500 }
        )
      }
    }

    // Cleanup
    if (conversionTempDir) { await cleanupTempDir(conversionTempDir); conversionTempDir = null }
    if (activeChunkDir) { await cleanupChunkDir(activeChunkDir); activeChunkDir = null }

    if (!transcribedText || transcribedText.trim().length === 0) {
      zaiInstance = null
      return NextResponse.json(
        { success: false, error: 'La transcription a retourné un texte vide. Vérifiez que l\'audio contient de la parole claire en français.' },
        { status: 400 }
      )
    }

    zaiInstance = null

    console.log(`[Transcribe] Final result via ${usedMethod} (${transcribedText.length} chars): "${transcribedText.substring(0, 300)}..."`)

    return NextResponse.json({
      success: true,
      originalText: transcribedText,
      translatedText: transcribedText,
      language: 'Français',
      detectedLanguage: 'Français',
      duration: audioDuration
    })
  } catch (error: any) {
    console.error('[Transcribe] API Error:', error.message)
    zaiInstance = null
    if (conversionTempDir) { await cleanupTempDir(conversionTempDir) }
    if (activeChunkDir) { await cleanupChunkDir(activeChunkDir) }
    return NextResponse.json(
      { success: false, error: `Erreur serveur: ${error.message}` },
      { status: 500 }
    )
  }
}

/**
 * Merge texts from audio chunks.
 * Tries to find overlapping text at chunk boundaries and deduplicate.
 */
function mergeChunkTexts(chunkTexts: string[]): string {
  if (chunkTexts.length === 0) return ''
  if (chunkTexts.length === 1) return chunkTexts[0]

  let merged = chunkTexts[0]

  for (let i = 1; i < chunkTexts.length; i++) {
    const current = chunkTexts[i]
    const overlap = findBestOverlap(merged, current)
    if (overlap > 0) {
      merged = merged + ' ' + current.substring(overlap).trim()
    } else {
      merged = merged + ' ' + current
    }
  }

  return merged.trim()
}

function findBestOverlap(previous: string, current: string): number {
  const prevWords = previous.toLowerCase().split(/\s+/).filter(w => w.length > 0)
  const currWords = current.toLowerCase().split(/\s+/).filter(w => w.length > 0)

  let bestOverlapWords = 0
  for (let overlapSize = 1; overlapSize <= Math.min(8, prevWords.length, currWords.length); overlapSize++) {
    const endOfPrev = prevWords.slice(-overlapSize)
    const startOfCurr = currWords.slice(0, overlapSize)
    let matches = true
    for (let j = 0; j < overlapSize; j++) {
      if (endOfPrev[j] !== startOfCurr[j]) { matches = false; break }
    }
    if (matches) bestOverlapWords = overlapSize
  }

  if (bestOverlapWords === 0) return 0

  let charOffset = 0
  const words = current.split(/\s+/)
  for (let i = 0; i < bestOverlapWords && i < words.length; i++) {
    charOffset += (i > 0 ? 1 : 0) + words[i].length
  }
  return charOffset
}

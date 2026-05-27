/**
 * TERAVOX AI - Audio Converter Utility
 * 
 * Converts any audio format to WAV mono 16kHz PCM using FFmpeg.
 * Uses child_process directly (no fluent-ffmpeg dependency) for maximum
 * compatibility with Next.js Turbopack dev server.
 * 
 * Supports: MP3, OGG, M4A, AAC, FLAC, AMR, WAV, WebM, WMA, OPUS,
 * 3GP, AIFF, AU, CAF, and any format FFmpeg can decode.
 * 
 * Mobile compatibility: Handles Android (AMR, OGG, 3GP, AAC, WebM)
 * and iPhone (M4A, AAC, CAF, WAV) audio formats.
 */

import { execFile } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import os from 'os'
import crypto from 'crypto'

// FFmpeg and ffprobe binary paths — already installed system-wide
const FFMPEG_PATH = '/usr/bin/ffmpeg'
const FFPROBE_PATH = '/usr/bin/ffprobe'

/**
 * MIME type to extension mapping for audio formats.
 * Covers all common formats including mobile-specific ones.
 */
export const AUDIO_MIME_MAP: Record<string, string> = {
  // Standard formats
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mpg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/ogg': 'ogg',
  'audio/x-ogg': 'ogg',
  'audio/vorbis': 'ogg',
  'audio/flac': 'flac',
  'audio/x-flac': 'flac',
  'audio/aac': 'aac',
  'audio/aacp': 'aac',
  'audio/x-aac': 'aac',
  'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/mp4': 'm4a',
  'audio/x-m4b': 'm4a',
  'audio/amr': 'amr',
  'audio/amr-wb': 'amr',
  'audio/x-amr': 'amr',
  'audio/webm': 'webm',
  'audio/x-webm': 'webm',
  'audio/wma': 'wma',
  'audio/x-ms-wma': 'wma',
  'audio/opus': 'opus',
  'audio/x-opus': 'opus',
  'audio/3gpp': '3gp',
  'audio/3gpp2': '3gp',
  'audio/x-3gpp': '3gp',
  'audio/aiff': 'aiff',
  'audio/x-aiff': 'aiff',
  'audio/au': 'au',
  'audio/basic': 'au',
  'audio/x-matroska': 'mkv',
  // Mobile-specific MIME types
  'audio/x-caf': 'caf',       // iPhone CAF
  'audio/vnd.rn-realaudio': 'ra',
  'audio/vnd.wave': 'wav',
  // Generic
  'audio/*': 'bin',
}

/**
 * Detect audio format from MIME type and/or filename.
 * Returns a normalized extension (lowercase).
 */
export function detectAudioFormat(mimeType: string | null, fileName: string | null): string {
  // 1. Try MIME type first
  if (mimeType && AUDIO_MIME_MAP[mimeType.toLowerCase()]) {
    return AUDIO_MIME_MAP[mimeType.toLowerCase()]
  }

  // 2. Try file extension
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase()
    if (ext) {
      const extMap: Record<string, string> = {
        mp3: 'mp3', mpg: 'mp3', mpeg: 'mp3',
        wav: 'wav', wave: 'wav',
        ogg: 'ogg', oga: 'ogg',
        m4a: 'm4a', m4b: 'm4a', m4r: 'm4a',
        aac: 'aac',
        flac: 'flac',
        amr: 'amr', awb: 'amr',
        webm: 'webm',
        wma: 'wma',
        opus: 'opus',
        '3gp': '3gp', '3g2': '3gp',
        aiff: 'aiff', aif: 'aiff', aifc: 'aiff',
        au: 'au', snd: 'au',
        caf: 'caf',
        mkv: 'mkv', mka: 'mkv',
        ra: 'ra', rm: 'ra',
      }
      if (extMap[ext]) return extMap[ext]
    }
  }

  // 3. Default: let FFmpeg auto-detect
  return 'bin'
}

/**
 * Get the FFmpeg input format flag for a given audio format extension.
 */
function getFfmpegInputFormat(ext: string): string | null {
  const formatMap: Record<string, string> = {
    '3gp': '3gp',
    'amr': 'amrnb',
    'awb': 'amrwb',
    'caf': 'caf',
    'mkv': 'matroska',
    'mka': 'matroska',
    'ra': 'rm',
    'au': 'au',
    'aiff': 'aiff',
  }
  return formatMap[ext] || null
}

/**
 * Get audio file duration using ffprobe.
 * Returns duration in seconds, or 0 if detection fails.
 */
export async function getAudioDuration(filePath: string): Promise<number> {
  return new Promise((resolve) => {
    // Use ffprobe (not ffmpeg) — ffmpeg does not support -show_entries
    execFile(
      FFPROBE_PATH,
      ['-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', filePath],
      { timeout: 10000 },
      (error, stdout) => {
        if (error) {
          // Fallback: parse from WAV header
          getAudioDurationFromWavHeader(filePath).then(resolve)
          return
        }
        const duration = parseFloat(stdout.trim())
        if (!isNaN(duration) && duration > 0) {
          resolve(Math.round(duration))
        } else {
          // Fallback: parse from WAV header if ffprobe returns 0
          getAudioDurationFromWavHeader(filePath).then(resolve)
        }
      }
    )
  })
}

/**
 * Fallback: parse duration from WAV file header.
 * WAV header: bytes 4-7 = file size - 8, sample rate at bytes 24-27.
 */
async function getAudioDurationFromWavHeader(filePath: string): Promise<number> {
  try {
    const fd = await fs.open(filePath, 'r')
    const header = Buffer.alloc(44)
    await fd.read(header, 0, 44, 0)
    await fd.close()

    // Check RIFF header
    if (header.toString('ascii', 0, 4) !== 'RIFF') return 0

    const chunkSize = header.readUInt32LE(4)
    const numChannels = header.readUInt16LE(22)
    const sampleRate = header.readUInt32LE(24)
    const bitsPerSample = header.readUInt16LE(34)

    if (sampleRate === 0 || numChannels === 0 || bitsPerSample === 0) return 0

    const byteRate = sampleRate * numChannels * (bitsPerSample / 8)
    if (byteRate === 0) return 0

    const dataSize = chunkSize - 36 // data subchunk size
    const duration = dataSize / byteRate
    return Math.round(duration)
  } catch {
    return 0
  }
}

/**
 * Audio conversion result.
 */
export interface ConversionResult {
  /** Path to the converted WAV file */
  wavPath: string
  /** Duration in seconds (0 if unknown) */
  duration: number
  /** Original format detected */
  originalFormat: string
  /** Size of converted file in bytes */
  wavSize: number
  /** Temporary directory to clean up */
  tempDir: string
}

/**
 * Convert any audio file to WAV mono 16kHz PCM using FFmpeg via child_process.
 * 
 * Pipeline:
 * 1. Save input buffer to a temp file (with correct extension for FFmpeg detection)
 * 2. Run FFmpeg: resample to 16kHz, downmix to mono, PCM 16-bit LE
 * 3. Return path to converted WAV file
 * 
 * The caller is responsible for cleaning up the temp directory.
 */
export async function convertToWav(
  audioBuffer: Buffer,
  originalMimeType: string | null,
  originalFileName: string | null
): Promise<ConversionResult> {
  // Create a unique temp directory for this conversion
  const tempDir = path.join(os.tmpdir(), `teravox-${crypto.randomUUID()}`)
  await fs.mkdir(tempDir, { recursive: true })

  try {
    // Detect the original format
    const originalFormat = detectAudioFormat(originalMimeType, originalFileName)
    const inputFormat = getFfmpegInputFormat(originalFormat)

    // Save input buffer to temp file with correct extension
    const inputExt = originalFormat === 'bin' ? 'audio' : originalFormat
    const inputPath = path.join(tempDir, `input.${inputExt}`)
    const outputPath = path.join(tempDir, 'output.wav')

    await fs.writeFile(inputPath, audioBuffer)
    console.log(`[AudioConverter] Input: ${inputPath} (${(audioBuffer.length / 1024).toFixed(1)}KB, format: ${originalFormat}, mime: ${originalMimeType})`)

    // Build FFmpeg arguments
    const ffmpegArgs: string[] = ['-y'] // Overwrite output

    // Add input format if needed
    if (inputFormat) {
      ffmpegArgs.push('-f', inputFormat)
    }

    // Input file
    ffmpegArgs.push('-i', inputPath)

    // Audio encoding options optimized for ASR accuracy
    // Keep it SIMPLE — aggressive filtering can distort speech and cause ASR misrecognition.
    // The ASR model (especially multilingual ones) works best with clean, natural-sounding audio.
    // Pipeline: resample → gentle highpass/lowpass → volume normalization
    ffmpegArgs.push(
      '-vn',                          // No video
      '-af', 'aresample=16000:resampler=soxr:precision=28,highpass=f=80,lowpass=f=7500,volume=1.3,dynaudnorm=f=150:g=15',
      '-acodec', 'pcm_s16le',        // 16-bit PCM
      '-ar', '16000',                 // 16kHz sample rate (optimal for ASR)
      '-ac', '1',                     // Mono
      '-f', 'wav',                    // WAV container
      outputPath
    )

    console.log(`[AudioConverter] FFmpeg command: ${FFMPEG_PATH} ${ffmpegArgs.join(' ')}`)

    // Run FFmpeg via child_process
    await new Promise<void>((resolve, reject) => {
      execFile(
        FFMPEG_PATH,
        ffmpegArgs,
        { timeout: 120000, maxBuffer: 10 * 1024 * 1024 }, // 2min timeout, 10MB buffer
        (error, stdout, stderr) => {
          if (error) {
            console.error(`[AudioConverter] FFmpeg error: ${error.message}`)
            console.error(`[AudioConverter] FFmpeg stderr: ${stderr?.slice(-500)}`)
            reject(new Error(`Conversion FFmpeg échouée: ${error.message}`))
            return
          }
          if (stderr) {
            // FFmpeg outputs progress info to stderr, log last few lines
            const lines = stderr.split('\n').filter(l => l.trim())
            if (lines.length > 0) {
              console.log(`[AudioConverter] FFmpeg output: ${lines[lines.length - 1]}`)
            }
          }
          resolve()
        }
      )
    })

    // Verify output exists and get size
    const outputStat = await fs.stat(outputPath)
    if (outputStat.size === 0) {
      throw new Error('Le fichier WAV converti est vide. L\'audio source est peut-être corrompu ou ne contient pas de flux audio valide.')
    }

    // Get duration of the converted audio
    const duration = await getAudioDuration(outputPath)

    console.log(`[AudioConverter] Output: ${outputPath} (${(outputStat.size / 1024).toFixed(1)}KB, ${duration}s)`)

    return {
      wavPath: outputPath,
      duration,
      originalFormat,
      wavSize: outputStat.size,
      tempDir,
    }
  } catch (error) {
    // Clean up temp dir on failure
    try {
      await fs.rm(tempDir, { recursive: true, force: true })
    } catch {}
    throw error
  }
}

/**
 * Clean up the temporary directory created during conversion.
 */
export async function cleanupTempDir(tempDir: string): Promise<void> {
  try {
    await fs.rm(tempDir, { recursive: true, force: true })
  } catch (error) {
    console.warn(`[AudioConverter] Failed to cleanup temp dir: ${tempDir}`, error)
  }
}

/**
 * Read a converted WAV file and return its base64 representation.
 */
export async function readWavAsBase64(wavPath: string): Promise<string> {
  const buffer = await fs.readFile(wavPath)
  return buffer.toString('base64')
}

/**
 * Split a WAV file into chunks of a given duration using FFmpeg.
 * Returns an array of paths to chunk WAV files.
 * The caller is responsible for cleaning up the temp directory.
 */
export async function splitWavIntoChunks(
  wavPath: string,
  chunkDurationSec: number = 25
): Promise<{ chunkPaths: string[]; chunkDir: string }> {
  const chunkDir = path.join(os.tmpdir(), `teravox-chunks-${crypto.randomUUID()}`)
  await fs.mkdir(chunkDir, { recursive: true })

  const chunkPattern = path.join(chunkDir, 'chunk_%03d.wav')

  console.log(`[AudioConverter] Splitting ${wavPath} into ${chunkDurationSec}s chunks...`)

  await new Promise<void>((resolve, reject) => {
    execFile(
      FFMPEG_PATH,
      [
        '-i', wavPath,
        '-f', 'segment',
        '-segment_time', String(chunkDurationSec),
        '-ar', '16000',
        '-ac', '1',
        '-acodec', 'pcm_s16le',
        '-reset_timestamps', '1',
        chunkPattern
      ],
      { timeout: 120000, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          console.error(`[AudioConverter] Split error: ${error.message}`)
          reject(new Error(`Découpage audio échoué: ${error.message}`))
          return
        }
        resolve()
      }
    )
  })

  // List all chunk files sorted
  const files = await fs.readdir(chunkDir)
  const chunkFiles = files
    .filter(f => f.startsWith('chunk_') && f.endsWith('.wav'))
    .sort()

  const chunkPaths = chunkFiles.map(f => path.join(chunkDir, f))
  console.log(`[AudioConverter] Split into ${chunkPaths.length} chunks`)

  return { chunkPaths, chunkDir }
}

/**
 * Clean up the chunk directory.
 */
export async function cleanupChunkDir(chunkDir: string): Promise<void> {
  try {
    await fs.rm(chunkDir, { recursive: true, force: true })
  } catch (error) {
    console.warn(`[AudioConverter] Failed to cleanup chunk dir: ${chunkDir}`, error)
  }
}

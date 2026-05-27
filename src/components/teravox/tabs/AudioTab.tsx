'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore, type SpeakerRole, type AudioFile, type TranscriptionSegment } from '@/store/teravox-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Mic, Upload, Trash2, FileAudio, Clock, User,
  AlertCircle, CheckCircle2, Loader2, Volume2, StopCircle,
  RefreshCw, FileUp, Music, Signal, BarChart3, Sparkles
} from 'lucide-react'

const speakerRoles: SpeakerRole[] = ['Expert', 'Demandeur', 'Défendeur', 'Témoin', 'Conseiller', 'Autre']

const supportedFormats = ['MP3', 'WAV', 'OGG', 'M4A', 'AAC', 'FLAC', 'AMR', 'WebM', 'WMA', 'OPUS', '3GP', 'AIFF', 'CAF']

const AUDIO_ACCEPT = [
  'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg',
  'audio/flac', 'audio/aac', 'audio/x-aac', 'audio/m4a', 'audio/x-m4a',
  'audio/mp4', 'audio/amr', 'audio/webm', 'audio/wma', 'audio/x-ms-wma',
  'audio/opus', 'audio/x-opus', 'audio/aiff', 'audio/x-aiff',
  'audio/3gpp', 'audio/3gpp2', 'audio/x-caf', 'audio/amr-wb', 'audio/*',
  '.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.amr', '.webm',
  '.wma', '.opus', '.3gp', '.aiff', '.caf', '.au', '.mkv'
].join(',')

function detectFormatFromFile(file: File): string {
  const map: Record<string, string> = {
    'audio/mpeg': 'MP3', 'audio/mp3': 'MP3', 'audio/wav': 'WAV',
    'audio/x-wav': 'WAV', 'audio/ogg': 'OGG', 'audio/flac': 'FLAC',
    'audio/aac': 'AAC', 'audio/m4a': 'M4A', 'audio/mp4': 'M4A',
    'audio/amr': 'AMR', 'audio/webm': 'WEBM', 'audio/wma': 'WMA',
    'audio/opus': 'OPUS', 'audio/3gpp': '3GP', 'audio/aiff': 'AIFF',
  }
  if (file.type && map[file.type.toLowerCase()]) return map[file.type.toLowerCase()]
  const ext = file.name.split('.').pop()?.toUpperCase() || ''
  const extMap: Record<string, string> = { MP3:'MP3', WAV:'WAV', OGG:'OGG', M4A:'M4A', AAC:'AAC', FLAC:'FLAC', AMR:'AMR', WEBM:'WEBM', WMA:'WMA', OPUS:'OPUS', '3GP':'3GP', AIFF:'AIFF', CAF:'CAF' }
  return extMap[ext] || ext || 'AUDIO'
}

function getBestRecorderMimeType(): string {
  const candidates = [
    'audio/wav',
    'audio/webm;codecs=pcm',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4',
  ]
  for (const m of candidates) { if (MediaRecorder.isTypeSupported(m)) return m }
  return ''
}

/** Animated sound wave bars for the recording state */
function SoundWaveVisualizer() {
  return (
    <div className="audio-wave flex items-center justify-center h-10 gap-[3px]">
      {[...Array(7)].map((_, i) => (
        <span key={i} className="block w-[3px] rounded-full" style={{ height: '100%' }} />
      ))}
    </div>
  )
}

export default function AudioTab() {
  const {
    activeDossier, audioFiles, addAudioFile, updateAudioFile, deleteAudioFile,
    isRecording, setIsRecording, recordingSpeaker, setRecordingSpeaker,
    recordingCustomTitle, setRecordingCustomTitle, addSpeaker, addTranscription,
    activeProjectId, createNewProject, saveCurrentProject
  } = useTeravoxStore()

  const [selectedSpeaker, setSelectedSpeaker] = useState<SpeakerRole>('Expert')
  const [customTitle, setCustomTitle] = useState('')
  const [showPreModal, setShowPreModal] = useState(false)
  const [pendingAction, setPendingAction] = useState<'record' | 'upload' | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioBlobs, setAudioBlobs] = useState<Record<string, Blob>>({})

  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
    }
  }, [])

  const ensureProject = useCallback(() => {
    if (!activeProjectId) {
      const projectName = activeDossier?.nom || `Projet ${new Date().toLocaleDateString('fr-FR')}`
      createNewProject(projectName, activeDossier || undefined)
    }
  }, [activeProjectId, activeDossier, createNewProject])

  const transcribeAudio = useCallback(async (audioId: string, audioBlob: Blob) => {
    updateAudioFile(audioId, { status: 'processing', progress: 10, errorMessage: undefined })
    try {
      updateAudioFile(audioId, { progress: 20 })
      const audio = useTeravoxStore.getState().audioFiles.find(a => a.id === audioId)
      const fileName = audio?.name || 'audio.webm'
      const file = audioBlob instanceof File ? audioBlob : new File([audioBlob], fileName, { type: audioBlob.type || 'audio/webm' })

      const formData = new FormData()
      formData.append('audio', file)
      formData.append('language', 'Français')
      formData.append('fileName', fileName)

      updateAudioFile(audioId, { progress: 30 })

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 600000)

      let response: Response
      try {
        response = await fetch('/api/transcribe', {
          method: 'POST',
          body: formData,
          signal: controller.signal
        })
      } catch (fetchError: any) {
        clearTimeout(timeoutId)
        if (fetchError.name === 'AbortError') {
          updateAudioFile(audioId, { status: 'error', progress: 0, errorMessage: 'La transcription a pris trop de temps. Réessayez avec un audio plus court.' })
        } else {
          updateAudioFile(audioId, { status: 'error', progress: 0, errorMessage: `Erreur réseau: ${fetchError.message}. Vérifiez votre connexion et réessayez.` })
        }
        return
      }
      clearTimeout(timeoutId)

      updateAudioFile(audioId, { progress: 70 })

      if (!response.ok) {
        let errorMsg = 'Erreur serveur'
        try { const errData = await response.json(); errorMsg = errData.error || errorMsg } catch {}
        updateAudioFile(audioId, { status: 'error', progress: 0, errorMessage: errorMsg })
        return
      }

      const result = await response.json()
      updateAudioFile(audioId, { progress: 90 })

      if (!result.success) {
        updateAudioFile(audioId, { status: 'error', progress: 0, errorMessage: result.error || 'Erreur inconnue' })
        return
      }

      updateAudioFile(audioId, { status: 'completed', progress: 100, duration: result.duration || audio?.duration || 0 })

      const currentAudio = useTeravoxStore.getState().audioFiles.find(a => a.id === audioId)
      if (currentAudio) {
        addTranscription({
          id: crypto.randomUUID(),
          audioId: currentAudio.id,
          speakerId: currentAudio.speakerId,
          speakerRole: currentAudio.speakerRole,
          speakerName: currentAudio.speakerRole === 'Autre' ? (useTeravoxStore.getState().recordingCustomTitle || 'Autre') : currentAudio.speakerRole,
          startTime: 0,
          endTime: currentAudio.duration || result.duration || 120,
          originalText: result.originalText || '',
          translatedText: result.translatedText || result.originalText || '',
          language: 'Français',
          isEdited: false,
          isValidated: false
        })
      }

      saveCurrentProject()
    } catch (error: any) {
      updateAudioFile(audioId, { status: 'error', progress: 0, errorMessage: error.message || 'Erreur réseau.' })
    }
  }, [addTranscription, updateAudioFile, saveCurrentProject])

  const retryTranscription = useCallback((audioId: string) => {
    const blob = audioBlobs[audioId]
    if (blob) transcribeAudio(audioId, blob)
  }, [audioBlobs, transcribeAudio])

  const openPreModal = (action: 'record' | 'upload') => {
    ensureProject()
    const state = useTeravoxStore.getState()
    if (!state.activeProjectId && !state.activeDossier) {
      alert('Veuillez d\'abord créer un dossier de travail dans l\'onglet Dossier avant d\'enregistrer ou importer un audio.')
      return
    }
    setPendingAction(action)
    setSelectedSpeaker('Expert')
    setCustomTitle('')
    setShowPreModal(true)
  }

  const confirmAndProceed = () => {
    if (selectedSpeaker === 'Autre' && !customTitle.trim()) return
    setRecordingSpeaker(selectedSpeaker)
    setRecordingCustomTitle(customTitle)
    setShowPreModal(false)
    ensureProject()
    if (pendingAction === 'record') startRecording()
    else if (pendingAction === 'upload') fileInputRef.current?.click()
    setPendingAction(null)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: { ideal: 48000 },
          channelCount: { ideal: 1 }
        }
      })
      streamRef.current = stream
      const mimeType = getBestRecorderMimeType()
      const opts: MediaRecorderOptions = {}
      if (mimeType) opts.mimeType = mimeType
      opts.audioBitsPerSecond = 256000

      const mediaRecorder = new MediaRecorder(stream, opts)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mediaRecorder.onstop = () => {
        const actualMime = mediaRecorder.mimeType || mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type: actualMime })
        const url = URL.createObjectURL(blob)
        const speakerName = selectedSpeaker === 'Autre' ? customTitle : selectedSpeaker
        const speakerId = crypto.randomUUID()
        addSpeaker({ id: speakerId, role: selectedSpeaker, customTitle: selectedSpeaker === 'Autre' ? customTitle : undefined, name: speakerName })

        const fmt = actualMime.includes('ogg') ? 'OGG' : actualMime.includes('mp4') ? 'M4A' : 'WEBM'
        const af: AudioFile = {
          id: crypto.randomUUID(), name: `Enregistrement_${speakerName}_${new Date().toLocaleTimeString('fr-FR')}.${fmt.toLowerCase()}`,
          url, speakerId, speakerRole: selectedSpeaker, duration: recordingTime, format: fmt,
          language: 'Français', uploadedAt: new Date(), status: 'pending', progress: 0
        }
        addAudioFile(af)
        setAudioBlobs(prev => ({ ...prev, [af.id]: blob }))
        transcribeAudio(af.id, blob)
        if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null }
      }

      mediaRecorder.start(500)
      setIsRecording(true)
      setRecordingTime(0)
      timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000)
    } catch {
      alert('Impossible d\'accéder au microphone. Vérifiez les permissions de votre navigateur.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const currentSpeaker = useTeravoxStore.getState().recordingSpeaker || 'Expert'
    const currentCustom = useTeravoxStore.getState().recordingCustomTitle
    const speakerName = currentSpeaker === 'Autre' ? currentCustom : currentSpeaker

    Array.from(files).forEach(file => {
      const format = detectFormatFromFile(file)
      const url = URL.createObjectURL(file)
      const speakerId = crypto.randomUUID()
      addSpeaker({ id: speakerId, role: currentSpeaker, customTitle: currentSpeaker === 'Autre' ? currentCustom : undefined, name: speakerName })
      const af: AudioFile = {
        id: crypto.randomUUID(), name: file.name, file, url, speakerId, speakerRole: currentSpeaker,
        duration: 0, format, language: 'Français', uploadedAt: new Date(), status: 'pending', progress: 0
      }
      addAudioFile(af)
      setAudioBlobs(prev => ({ ...prev, [af.id]: file }))
      transcribeAudio(af.id, file)
    })
    e.target.value = ''
  }

  const formatTime = (s: number) => `${Math.floor(s/3600).toString().padStart(2,'0')}:${Math.floor((s%3600)/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`

  // Status bar counts
  const totalCount = audioFiles.length
  const processingCount = audioFiles.filter(a => a.status === 'processing').length
  const completedCount = audioFiles.filter(a => a.status === 'completed').length
  const errorCount = audioFiles.filter(a => a.status === 'error').length

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading flex items-center gap-2 sm:gap-3 text-gradient-primary">
          <Mic className="w-4 h-4 sm:w-6 sm:h-6 text-[#00b4ff]" />
          Enregistrer ou importer un audio
        </h1>
        <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">
          Transcription automatique en français. Tous les formats audio sont acceptés.
        </p>
      </div>

      {/* Status Bar */}
      {totalCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card-premium">
            <FileAudio className="w-4 h-4 text-[#00b4ff]" />
            <span className="text-sm text-[#c0c0c0]/70">Total</span>
            <span className="text-sm font-semibold text-white">{totalCount}</span>
          </div>
          {processingCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card-premium">
              <Loader2 className="w-4 h-4 text-[#00b4ff] animate-spin" />
              <span className="text-sm text-[#c0c0c0]/70">En cours</span>
              <span className="text-sm font-semibold text-[#00b4ff]">{processingCount}</span>
            </div>
          )}
          {completedCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card-premium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-sm text-[#c0c0c0]/70">Terminés</span>
              <span className="text-sm font-semibold text-emerald-400">{completedCount}</span>
            </div>
          )}
          {errorCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card-premium">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-sm text-[#c0c0c0]/70">Erreurs</span>
              <span className="text-sm font-semibold text-red-400">{errorCount}</span>
            </div>
          )}
        </div>
      )}

      {/* No Dossier Warning */}
      {!activeDossier && !activeProjectId && (
        <Card className="glass-card-premium rounded-2xl border-yellow-500/30">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
            <p className="text-sm text-yellow-500/80">Commencez par créer un dossier dans l&apos;onglet Dossier pour organiser votre travail.</p>
          </CardContent>
        </Card>
      )}

      {/* Main Recording / Upload Card */}
      {(activeDossier || activeProjectId) && (
        <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/20">
          <CardContent className="py-8">
            <div className="flex flex-col items-center gap-6">
              {isRecording ? (
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                  {/* Pulsing rings + mic animation */}
                  <div className="relative flex items-center justify-center w-20 h-20 sm:w-28 sm:h-28 mx-auto">
                    {/* Outer pulsing ring */}
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-red-500/20"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    {/* Middle pulsing ring */}
                    <motion.div
                      className="absolute inset-2 rounded-full border-2 border-red-500/30"
                      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                    />
                    {/* Inner pulsing ring */}
                    <motion.div
                      className="absolute inset-4 rounded-full border border-red-400/40"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.7, 0.1, 0.7] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    />
                    {/* Core mic circle */}
                    <motion.div
                      className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-500/20 flex items-center justify-center z-10"
                      animate={{ boxShadow: ['0 0 0 0 rgba(239,68,68,0.3)', '0 0 0 16px rgba(239,68,68,0)'] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <Mic className="w-9 h-9 text-red-400" />
                    </motion.div>
                  </div>

                  {/* Timer */}
                  <p className="text-xl sm:text-2xl font-mono text-red-400 mt-5">{formatTime(recordingTime)}</p>

                  {/* Sound wave visualization */}
                  <div className="mt-3 flex justify-center">
                    <SoundWaveVisualizer />
                  </div>

                  {/* Quality & language badges */}
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <span className="text-[11px] px-3 py-1 rounded-xl bg-red-500/10 text-red-300/70 border border-red-500/20 flex items-center gap-1">
                      <Signal className="w-3 h-3" />REC
                    </span>
                    <span className="text-[11px] px-3 py-1 rounded-xl bg-[#00b4ff]/5 text-[#00b4ff]/60 border border-[#00b4ff]/15">
                      Français
                    </span>
                    <span className="text-[11px] px-3 py-1 rounded-xl bg-emerald-500/5 text-emerald-400/60 border border-emerald-500/15 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />Haute qualité
                    </span>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl bg-[#00b4ff]/10 flex items-center justify-center mx-auto mb-4 border border-[#00b4ff]/10">
                    <Mic className="w-12 h-12 text-[#00b4ff]/40" />
                  </div>
                  <p className="text-[#c0c0c0]/50">Sélectionnez le locuteur, puis enregistrez ou importez</p>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3">
                {!isRecording ? (
                  <>
                    <Button onClick={() => openPreModal('record')} className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-500 text-white shadow-lg shadow-red-500/20 h-10 sm:h-12 px-5 transition-all hover:shadow-red-500/30 hover:-translate-y-0.5">
                      <Mic className="w-5 h-5 mr-2" />Enregistrer
                    </Button>
                    <Button onClick={() => openPreModal('upload')} className="btn-teravox rounded-xl text-white shadow-lg shadow-[#00b4ff]/20 h-10 sm:h-12 px-5">
                      <Upload className="w-5 h-5 mr-2" />Importer
                    </Button>
                  </>
                ) : (
                  <Button onClick={stopRecording} className="rounded-xl bg-red-500 hover:bg-red-600 text-white h-10 sm:h-12 px-8 transition-all hover:shadow-red-500/30">
                    <StopCircle className="w-5 h-5 mr-2" />Arrêter
                  </Button>
                )}
              </div>

              {/* Format badges */}
              <div className="flex flex-wrap justify-center gap-1.5">
                {supportedFormats.slice(0, 8).map(fmt => (
                  <span key={fmt} className="text-[10px] px-2.5 py-0.5 rounded-xl bg-[#00b4ff]/5 text-[#00b4ff]/40 border border-[#00b4ff]/10">{fmt}</span>
                ))}
                <span className="text-[10px] px-2.5 py-0.5 rounded-xl bg-emerald-500/5 text-emerald-400/40 border border-emerald-500/10">Auto WAV 16kHz</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-xl bg-[#00b4ff]/5 text-[#00b4ff]/40 border border-[#00b4ff]/10">Français</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Divider */}
      {audioFiles.length > 0 && (
        <div className="divider-glow" />
      )}

      {/* Audio Files List */}
      {audioFiles.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm sm:text-base font-semibold font-heading text-white flex items-center gap-2">
            <FileAudio className="w-5 h-5 text-[#00b4ff]" />
            Audios du dossier <span className="text-sm font-normal text-[#c0c0c0]/40">({audioFiles.length})</span>
          </h3>
          {audioFiles.map((audio, i) => (
            <motion.div key={audio.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}>
              <Card className={`glass-card-premium rounded-2xl transition-all duration-300 ${audio.status === 'error' ? 'border-red-500/30' : audio.status === 'completed' ? 'border-emerald-500/20' : audio.status === 'processing' ? 'border-[#00b4ff]/20 animate-border-glow' : 'border-yellow-500/15'}`}>
                <CardContent className="py-4 px-5">
                  <div className="flex items-center gap-3">
                    {/* Status icon */}
                    <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${audio.status === 'completed' ? 'bg-emerald-500/10' : audio.status === 'processing' ? 'bg-[#00b4ff]/10' : audio.status === 'error' ? 'bg-red-500/10' : 'bg-yellow-500/10'}`}>
                      {audio.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> :
                       audio.status === 'processing' ? <Loader2 className="w-5 h-5 text-[#00b4ff] animate-spin" /> :
                       audio.status === 'error' ? <AlertCircle className="w-5 h-5 text-red-500" /> :
                       <Clock className="w-5 h-5 text-yellow-500" />}
                    </div>
                    {/* Audio info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white truncate">{audio.name}</p>
                        {/* Qualité audio badge */}
                        {audio.status === 'completed' && (
                          <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/20 flex items-center gap-1">
                            <BarChart3 className="w-2.5 h-2.5" />HQ
                          </span>
                        )}
                        {audio.status === 'processing' && (
                          <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-lg bg-[#00b4ff]/10 text-[#00b4ff]/70 border border-[#00b4ff]/20 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" />IA
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs text-[#00b4ff]/60 flex items-center gap-1"><User className="w-3 h-3" />{audio.speakerRole}</span>
                        <span className="text-xs text-[#c0c0c0]/40 flex items-center gap-1"><Music className="w-3 h-3" />{audio.format}</span>
                        {audio.duration > 0 && <span className="text-xs text-[#c0c0c0]/40 flex items-center gap-1"><Clock className="w-3 h-3" />{formatTime(audio.duration)}</span>}
                        <span className="text-xs text-[#c0c0c0]/30 flex items-center gap-1">
                          <Signal className="w-3 h-3" />
                          {audio.status === 'completed' ? 'Qualité optimale' : audio.status === 'processing' ? 'Analyse en cours' : audio.status === 'error' ? 'Échec' : 'En attente'}
                        </span>
                      </div>
                      {/* Processing progress bar */}
                      {audio.status === 'processing' && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] text-[#00b4ff]/60 flex items-center gap-1"><FileUp className="w-3 h-3" />Transcription IA...</span>
                            <span className="text-[10px] text-[#00b4ff]/60">{audio.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-[#0a1628] rounded-full overflow-hidden">
                            <motion.div className="h-full bg-gradient-to-r from-[#0066ff] to-[#00b4ff] rounded-full" style={{ width: `${audio.progress}%` }} transition={{ duration: 0.3 }} />
                          </div>
                        </div>
                      )}
                      {/* Error message & retry */}
                      {audio.status === 'error' && (
                        <div className="mt-2 space-y-2">
                          <p className="text-[11px] text-red-400/70">{audio.errorMessage || 'Erreur de traitement.'}</p>
                          <Button size="sm" variant="outline" onClick={() => retryTranscription(audio.id)} className="h-7 text-[11px] rounded-xl border-red-500/30 text-red-400 hover:bg-red-500/10">
                            <RefreshCw className="w-3 h-3 mr-1" />Réessayer
                          </Button>
                        </div>
                      )}
                    </div>
                    {/* Action buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      {audio.url && audio.status === 'completed' && (
                        <button className="p-2 rounded-xl text-[#c0c0c0]/40 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all" onClick={() => { const a = document.createElement('a'); a.href = audio.url!; a.download = audio.name; a.click() }}>
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => deleteAudioFile(audio.id)} className="p-2 rounded-xl text-[#c0c0c0]/40 hover:text-red-400 hover:bg-red-400/10 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" accept={AUDIO_ACCEPT} multiple className="hidden" onChange={handleFileUpload} />

      {/* Pre-modal (configure before record/upload) */}
      <AnimatePresence>
        {showPreModal && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="glass-card-premium rounded-2xl p-6 w-full max-w-md" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              {/* Modal header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#00b4ff]/10 flex items-center justify-center border border-[#00b4ff]/15">
                  {pendingAction === 'record' ? <Mic className="w-5 h-5 text-[#00b4ff]" /> : <Upload className="w-5 h-5 text-[#00b4ff]" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold font-heading text-white">
                    {pendingAction === 'record' ? 'Enregistrement' : 'Importation'}
                  </h3>
                  <p className="text-xs text-[#c0c0c0]/40">Configurez les paramètres audio</p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Language & quality indicator */}
                <div className="p-3 rounded-xl bg-[#00b4ff]/5 border border-[#00b4ff]/15 text-center flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-sm text-[#00b4ff]/80 flex items-center gap-1.5">
                    <Signal className="w-3.5 h-3.5" />
                    Français — Haute qualité
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400/70 border border-emerald-500/15 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />48kHz
                  </span>
                </div>

                {/* Divider */}
                <div className="divider-glow" />

                {/* Speaker select */}
                <div className="space-y-2">
                  <Label className="text-[#c0c0c0]/70 flex items-center gap-2"><User className="w-4 h-4 text-[#00b4ff]" />Locuteur principal</Label>
                  <Select value={selectedSpeaker} onValueChange={(v) => setSelectedSpeaker(v as SpeakerRole)}>
                    <SelectTrigger className="rounded-xl bg-[#0a1628]/80 border-[#00b4ff]/20 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#0a1628] border-[#00b4ff]/20 rounded-xl">
                      {speakerRoles.map(role => <SelectItem key={role} value={role} className="text-white focus:bg-[#00b4ff]/10 focus:text-[#00b4ff]">{role}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom title (when "Autre" selected) */}
                {selectedSpeaker === 'Autre' && (
                  <div className="space-y-2">
                    <Label className="text-[#c0c0c0]/70">Titre personnalisé</Label>
                    <Input value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="Ex: Notaire, Géomètre..." className="rounded-xl bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30" />
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3 pt-1">
                  <Button onClick={confirmAndProceed} disabled={selectedSpeaker === 'Autre' && !customTitle.trim()} className="flex-1 btn-teravox rounded-xl text-white h-11">
                    {pendingAction === 'record' ? <><Mic className="w-4 h-4 mr-2" />Démarrer</> : <><Upload className="w-4 h-4 mr-2" />Importer</>}
                  </Button>
                  <Button variant="outline" onClick={() => { setShowPreModal(false); setPendingAction(null) }} className="rounded-xl border-[#00b4ff]/20 text-[#c0c0c0]/60 h-11">Annuler</Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

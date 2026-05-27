'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore, type SpeakerRole } from '@/store/teravox-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  FileText,
  User,
  CheckCircle2,
  Clock,
  Trash2,
  AlertTriangle,
  Users,
  ShieldCheck,
  Hourglass,
  AlignLeft,
} from 'lucide-react'

const roleColors: Record<string, string> = {
  'Expert': 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
  'Demandeur': 'from-green-500/20 to-green-600/10 border-green-500/30',
  'Défendeur': 'from-orange-500/20 to-orange-600/10 border-orange-500/30',
  'Témoin': 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
  'Conseiller': 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30',
  'Autre': 'from-gray-500/20 to-gray-600/10 border-gray-500/30',
}
const roleTextColors: Record<string, string> = {
  'Expert': 'text-blue-400',
  'Demandeur': 'text-green-400',
  'Défendeur': 'text-orange-400',
  'Témoin': 'text-purple-400',
  'Conseiller': 'text-cyan-400',
  'Autre': 'text-gray-400',
}
const roleBadgeColors: Record<string, string> = {
  'Expert': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Demandeur': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Défendeur': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Témoin': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Conseiller': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  'Autre': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
}
const roleAccentColors: Record<string, string> = {
  'Expert': 'bg-blue-500',
  'Demandeur': 'bg-green-500',
  'Défendeur': 'bg-orange-500',
  'Témoin': 'bg-purple-500',
  'Conseiller': 'bg-cyan-500',
  'Autre': 'bg-gray-500',
}
const roleGradientBg: Record<string, string> = {
  'Expert': 'from-blue-500/10 via-blue-600/5 to-transparent',
  'Demandeur': 'from-green-500/10 via-green-600/5 to-transparent',
  'Défendeur': 'from-orange-500/10 via-orange-600/5 to-transparent',
  'Témoin': 'from-purple-500/10 via-purple-600/5 to-transparent',
  'Conseiller': 'from-cyan-500/10 via-cyan-600/5 to-transparent',
  'Autre': 'from-gray-500/10 via-gray-600/5 to-transparent',
}

function getWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export default function TranscriptionTab() {
  const { transcriptions, deleteTranscription, saveCurrentProject } = useTeravoxStore()

  // Confirmation modal state
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'single' | 'speaker'
    id: string
    name?: string
  } | null>(null)

  const groupedBySpeaker = transcriptions.reduce(
    (acc, t) => {
      const key = `${t.speakerId}-${t.speakerRole}`
      if (!acc[key])
        acc[key] = {
          speakerId: t.speakerId,
          speakerRole: t.speakerRole,
          speakerName: t.speakerName,
          segments: [],
        }
      acc[key].segments.push(t)
      return acc
    },
    {} as Record<
      string,
      {
        speakerId: string
        speakerRole: SpeakerRole
        speakerName: string
        segments: typeof transcriptions
      }
    >
  )

  const speakers = Object.values(groupedBySpeaker)
  const validatedCount = transcriptions.filter((t) => t.isValidated).length
  const pendingCount = transcriptions.filter((t) => !t.isValidated).length
  const totalWords = transcriptions.reduce((sum, t) => sum + getWordCount(t.translatedText), 0)

  const handleDeleteSingle = (id: string) => {
    deleteTranscription(id)
    saveCurrentProject()
    setConfirmDelete(null)
  }

  const handleDeleteSpeakerAll = (speakerId: string) => {
    const toDelete = transcriptions.filter((t) => t.speakerId === speakerId)
    toDelete.forEach((t) => deleteTranscription(t.id))
    saveCurrentProject()
    setConfirmDelete(null)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading flex items-center gap-2 sm:gap-3">
          <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-[#00b4ff]" />
          <span className="text-gradient-primary">Transcriptions</span>
        </h1>
        <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">
          Transcriptions françaises organisées par locuteur
        </p>
      </div>

      {speakers.length === 0 ? (
        /* ── Empty State with animated icon ── */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 sm:py-20">
          <div className="relative w-20 h-20 sm:w-28 sm:h-28 mx-auto mb-6">
            {/* Outer pulsing ring */}
            <div className="absolute inset-0 rounded-full bg-[#00b4ff]/5 animate-pulse-glow" />
            {/* Inner animated icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText
                className="w-14 h-14 text-[#00b4ff]/40 animate-icon-float"
                style={{ '--float-y': '-12px', '--rotate-start': '0deg', '--rotate-end': '5deg', '--duration': '5s' } as React.CSSProperties}
              />
            </div>
            {/* Shimmer overlay */}
            <div className="absolute inset-0 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base font-semibold font-heading text-[#c0c0c0]/60 mb-2">Aucune transcription</h3>
          <p className="text-sm text-[#c0c0c0]/40">
            Importez ou enregistrez des audios pour voir les transcriptions
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* ── Stats Cards with icons & gradient backgrounds ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/10 overflow-hidden">
              <CardContent className="py-4 px-4 relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-[#00b4ff]/10 to-transparent rounded-bl-3xl" />
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-[#00b4ff]/10 flex items-center justify-center shrink-0">
                    <Users className="w-4.5 h-4.5 text-[#00b4ff]" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-lg font-bold text-[#00b4ff]">{speakers.length}</p>
                    <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Locuteurs</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card-premium rounded-2xl border-green-500/10 overflow-hidden">
              <CardContent className="py-4 px-4 relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-green-500/10 to-transparent rounded-bl-3xl" />
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4.5 h-4.5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-lg font-bold text-green-400">{validatedCount}</p>
                    <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Validées</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card-premium rounded-2xl border-yellow-500/10 overflow-hidden">
              <CardContent className="py-4 px-4 relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-yellow-500/10 to-transparent rounded-bl-3xl" />
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-yellow-500/10 flex items-center justify-center shrink-0">
                    <Hourglass className="w-4.5 h-4.5 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-lg font-bold text-yellow-400">{pendingCount}</p>
                    <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">En attente</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card-premium rounded-2xl border-[#e0e0e0]/10 overflow-hidden">
              <CardContent className="py-4 px-4 relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-[#8b5cf6]/10 to-transparent rounded-bl-3xl" />
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center shrink-0">
                    <AlignLeft className="w-4.5 h-4.5 text-[#8b5cf6]" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-lg font-bold text-[#e0e0e0]">{transcriptions.length}</p>
                    <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Segments</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Total word count bar ── */}
          <div className="divider-glow" />

          {/* ── Speaker Sections ── */}
          {speakers.map((speaker, index) => (
            <motion.div
              key={speaker.speakerId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`glass-card-premium rounded-2xl border bg-gradient-to-r ${roleColors[speaker.speakerRole] || roleColors['Autre']} overflow-hidden`}
              >
                {/* Role-colored accent line at top */}
                <div
                  className={`h-1 w-full bg-gradient-to-r ${roleGradientBg[speaker.speakerRole] || roleGradientBg['Autre']}`}
                  style={{
                    background: `linear-gradient(90deg, var(--tw-gradient-stops), transparent)`,
                  }}
                >
                  <div
                    className={`h-full w-24 ${roleAccentColors[speaker.speakerRole] || roleAccentColors['Autre']} rounded-b-full`}
                  />
                </div>

                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${roleColors[speaker.speakerRole]} flex items-center justify-center shadow-lg`}
                      >
                        <User className={`w-5 h-5 ${roleTextColors[speaker.speakerRole]}`} />
                      </div>
                      <div>
                        <span className={`text-sm sm:text-base font-semibold ${roleTextColors[speaker.speakerRole]}`}>
                          {speaker.speakerName}
                        </span>
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-2 rounded-xl ${roleBadgeColors[speaker.speakerRole]}`}
                          >
                            {speaker.speakerRole}
                          </Badge>
                          <span className="text-xs text-[#c0c0c0]/30">
                            {speaker.segments.length} segment{speaker.segments.length > 1 ? 's' : ''}
                          </span>
                          <span className="text-xs text-[#c0c0c0]/25">
                            · {speaker.segments.reduce((s, seg) => s + getWordCount(seg.translatedText), 0)} mots
                          </span>
                        </div>
                      </div>
                    </CardTitle>
                    <button
                      onClick={() =>
                        setConfirmDelete({
                          type: 'speaker',
                          id: speaker.speakerId,
                          name: speaker.speakerName,
                        })
                      }
                      className="p-2 rounded-xl text-[#c0c0c0]/30 hover:text-red-400 hover:bg-red-400/10 transition-all"
                      title={`Supprimer toutes les transcriptions de ${speaker.speakerName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {speaker.segments.map((segment, segIndex) => (
                    <div key={segment.id} className="space-y-2">
                      {/* Segment header */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#00b4ff]/40">Français</span>
                        {segment.isValidated ? (
                          <CheckCircle2 className="w-3 h-3 text-green-400" />
                        ) : (
                          <Clock className="w-3 h-3 text-yellow-400" />
                        )}
                        {/* Word count indicator */}
                        <span className="text-[10px] text-[#8b5cf6]/50 ml-1">
                          {getWordCount(segment.translatedText)} mots
                        </span>
                        <button
                          onClick={() => setConfirmDelete({ type: 'single', id: segment.id })}
                          className="ml-auto p-1 rounded-xl text-[#c0c0c0]/20 hover:text-red-400 hover:bg-red-400/10 transition-all"
                          title="Supprimer cette transcription"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Transcription text block with hover effect */}
                      <div className="bg-[#0a1628]/60 rounded-xl p-4 border border-[#00b4ff]/5 hover:border-[#00b4ff]/15 hover:bg-[#0a1628]/80 transition-all duration-300 group">
                        <p className="text-sm text-[#e0e0e0]/90 leading-relaxed whitespace-pre-wrap group-hover:text-[#e0e0e0] transition-colors">
                          {segment.translatedText}
                        </p>
                      </div>

                      {/* Original text (collapsible) */}
                      {segment.originalText !== segment.translatedText && (
                        <details className="group/details">
                          <summary className="text-[10px] text-[#c0c0c0]/30 cursor-pointer hover:text-[#c0c0c0]/50 transition-colors">
                            Voir la transcription brute
                          </summary>
                          <div className="mt-1 bg-[#060d1a]/60 rounded-xl p-3 border border-[#00b4ff]/5">
                            <p className="text-xs text-[#c0c0c0]/40 italic">{segment.originalText}</p>
                          </div>
                        </details>
                      )}

                      {/* Divider between segments (not after last) */}
                      {segIndex < speaker.segments.length - 1 && <div className="divider-glow" />}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Confirmation Modal with glass-card-premium ── */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-card-premium rounded-2xl p-6 w-full max-w-md"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-heading text-white">Confirmer la suppression</h3>
                  <p className="text-sm text-[#c0c0c0]/50">Cette action est irréversible</p>
                </div>
              </div>

              {confirmDelete.type === 'single' ? (
                <p className="text-sm text-[#c0c0c0]/70 mb-6">
                  Voulez-vous vraiment supprimer cette transcription ? Le texte sera définitivement perdu.
                </p>
              ) : (
                <p className="text-sm text-[#c0c0c0]/70 mb-6">
                  Voulez-vous vraiment supprimer{' '}
                  <span className="text-white font-medium">{confirmDelete.name}</span> et toutes ses
                  transcriptions (
                  {transcriptions.filter((t) => t.speakerId === confirmDelete.id).length} segment
                  {transcriptions.filter((t) => t.speakerId === confirmDelete.id).length > 1 ? 's' : ''}) ?
                  Toutes les données seront définitivement perdues.
                </p>
              )}

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    if (confirmDelete.type === 'single') {
                      handleDeleteSingle(confirmDelete.id)
                    } else {
                      handleDeleteSpeakerAll(confirmDelete.id)
                    }
                  }}
                  className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 rounded-xl border-[#00b4ff]/20 text-[#c0c0c0]/60 hover:bg-[#00b4ff]/5 transition-all"
                >
                  Annuler
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

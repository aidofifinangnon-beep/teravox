'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore } from '@/store/teravox-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Eye, Edit3, Check, X, Save, RotateCcw, FileText, User,
  CheckCircle2, AlertTriangle, ClipboardCheck, PenLine, LayoutList
} from 'lucide-react'

export default function VisualizationTab() {
  const { transcriptions, updateTranscription } = useTeravoxStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  const handleEdit = (id: string, text: string) => {
    setEditingId(id)
    setEditText(text)
  }

  const handleSave = (id: string) => {
    updateTranscription(id, {
      translatedText: editText,
      isEdited: true,
      isValidated: false
    })
    setEditingId(null)
    setEditText('')
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditText('')
  }

  const handleValidate = (id: string) => {
    updateTranscription(id, { isValidated: true })
  }

  const handleInvalidate = (id: string) => {
    updateTranscription(id, { isValidated: false })
  }

  const handleReset = (id: string, originalText: string) => {
    updateTranscription(id, {
      translatedText: originalText,
      isEdited: false,
      isValidated: false
    })
  }

  const validatedCount = transcriptions.filter(t => t.isValidated).length
  const totalCount = transcriptions.length
  const allValidated = totalCount > 0 && validatedCount === totalCount
  const pendingCount = totalCount - validatedCount
  const validationPercent = totalCount > 0 ? Math.round((validatedCount / totalCount) * 100) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading flex items-center gap-2 sm:gap-3">
            <Eye className="w-5 h-5 sm:w-6 sm:h-6 text-[#00b4ff]" />
            <span className="text-gradient-primary">Visualisation & Édition</span>
          </h1>
          <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">
            Relisez, corrigez et validez les transcriptions
          </p>
        </div>

        {/* Pill-shaped mode toggle */}
        {transcriptions.length > 0 && (
          <div className="flex items-center bg-[#0a1628]/80 rounded-2xl p-1 border border-[#00b4ff]/10">
            <button
              onClick={() => setShowPreview(false)}
              className={`flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                !showPreview
                  ? 'btn-teravox shadow-lg shadow-[#00b4ff]/20'
                  : 'text-[#c0c0c0]/50 hover:text-[#c0c0c0]/80'
              }`}
            >
              <PenLine className="w-4 h-4" />
              Édition
            </button>
            <button
              onClick={() => setShowPreview(true)}
              className={`flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                showPreview
                  ? 'btn-teravox shadow-lg shadow-[#00b4ff]/20'
                  : 'text-[#c0c0c0]/50 hover:text-[#c0c0c0]/80'
              }`}
            >
              <FileText className="w-4 h-4" />
              Aperçu
            </button>
          </div>
        )}
      </div>

      {/* Status bar with progress */}
      {transcriptions.length > 0 && (
        <Card className={`glass-card-premium rounded-2xl ${allValidated ? 'border-green-500/30' : 'border-yellow-500/30'}`}>
          <CardContent className="py-4 px-5 space-y-3">
            {/* Top row: icon + message + counts */}
            <div className="flex items-center gap-3">
              <AnimatePresence mode="wait">
                {allValidated ? (
                  <motion.div
                    key="validated"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="shrink-0"
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="pending"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="shrink-0"
                  >
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${allValidated ? 'text-green-400/90' : 'text-yellow-400/90'}`}>
                  {allValidated
                    ? 'Toutes les transcriptions sont validées. Vous pouvez passer à l\'impression.'
                    : `${pendingCount} transcription${pendingCount > 1 ? 's' : ''} en attente de validation`
                  }
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <ClipboardCheck className="w-4 h-4 text-[#00b4ff]/60" />
                <span className="text-sm font-semibold text-[#00b4ff]">
                  {validatedCount}<span className="text-[#c0c0c0]/40 font-normal">/{totalCount}</span>
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 rounded-full bg-[#0a1628]/80 overflow-hidden border border-[#00b4ff]/5">
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${validationPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{
                  background: allValidated
                    ? 'linear-gradient(90deg, #10b981, #34d399)'
                    : 'linear-gradient(90deg, #0066ff, #00b4ff, #8b5cf6)',
                  boxShadow: allValidated
                    ? '0 0 12px rgba(16, 185, 129, 0.4)'
                    : '0 0 12px rgba(0, 180, 255, 0.3)',
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#c0c0c0]/40">Progression de la validation</span>
              <span className={`text-xs font-semibold ${allValidated ? 'text-green-400' : 'text-[#00b4ff]/80'}`}>
                {validationPercent}%
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {transcriptions.length === 0 ? (
        /* Empty state with animated icon */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-28 h-28 mx-auto mb-8 rounded-2xl bg-[#00b4ff]/5 border border-[#00b4ff]/10 flex items-center justify-center relative overflow-hidden">
            {/* Animated glow ring */}
            <div className="absolute inset-0 rounded-2xl animate-border-glow" />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Eye className="w-12 h-12 text-[#00b4ff]/40" />
            </motion.div>
          </div>
          <h3 className="text-sm sm:text-base font-semibold font-heading text-[#c0c0c0]/60 mb-2">Aucune transcription à visualiser</h3>
          <p className="text-sm text-[#c0c0c0]/40 max-w-sm mx-auto">
            Les transcriptions apparaîtront ici une fois les audios traités
          </p>
        </motion.div>
      ) : showPreview ? (
        /* Document preview mode */
        <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-center flex items-center justify-center gap-2">
              <LayoutList className="w-5 h-5 text-[#00b4ff]/60" />
              Aperçu du document final
            </CardTitle>
          </CardHeader>
          <div className="divider-glow mx-6" />
          <CardContent className="pt-4 space-y-6 max-w-2xl mx-auto">
            {(() => {
              const grouped = transcriptions.reduce((acc, t) => {
                const key = `${t.speakerId}-${t.speakerRole}`
                if (!acc[key]) {
                  acc[key] = { speakerRole: t.speakerRole, speakerName: t.speakerName, segments: [] }
                }
                acc[key].segments.push(t)
                return acc
              }, {} as Record<string, { speakerRole: string; speakerName: string; segments: typeof transcriptions }>)

              return Object.values(grouped).map((group, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#00b4ff]/10 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-[#00b4ff]/60" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold font-heading text-gradient-primary">{group.speakerName}</h3>
                      <span className="text-xs text-[#c0c0c0]/40">{group.speakerRole}</span>
                    </div>
                  </div>
                  <div className="pl-3 sm:pl-4 border-l-2 border-[#00b4ff]/10 space-y-3 ml-1 sm:ml-4">
                    {group.segments.map((seg, si) => (
                      <motion.div
                        key={seg.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 + si * 0.04 }}
                        className="bg-[#0a1628]/50 rounded-xl p-4 border border-[#00b4ff]/5"
                      >
                        <p className="text-sm text-[#e0e0e0]/80 leading-relaxed whitespace-pre-wrap">
                          {seg.translatedText}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          {seg.isEdited && (
                            <Badge variant="outline" className="text-[10px] px-2 bg-yellow-500/5 text-yellow-400/70 border-yellow-500/20 rounded-lg">
                              <Edit3 className="w-2.5 h-2.5 mr-1" />Modifié
                            </Badge>
                          )}
                          {seg.isValidated && (
                            <Badge variant="outline" className="text-[10px] px-2 bg-green-500/5 text-green-400/70 border-green-500/20 rounded-lg">
                              <CheckCircle2 className="w-2.5 h-2.5 mr-1" />Validé
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {i < Object.values(grouped).length - 1 && <div className="divider-glow" />}
                </motion.div>
              ))
            })()}
          </CardContent>
        </Card>
      ) : (
        /* Edit mode */
        <div className="space-y-4">
          {transcriptions.map((segment, index) => (
            <motion.div
              key={segment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card className={`glass-card-premium rounded-2xl transition-all duration-300 ${
                segment.isValidated ? 'border-green-500/25' :
                editingId === segment.id ? 'border-[#00b4ff]/40 shadow-[0_0_24px_rgba(0,180,255,0.08)]' : ''
              } hover:shadow-[0_0_30px_rgba(0,180,255,0.06)]`}>
                <CardContent className="py-4 px-5">
                  <div className="flex items-start gap-3">
                    {/* Speaker avatar */}
                    <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#00b4ff]/15 to-[#8b5cf6]/10 flex items-center justify-center border border-[#00b4ff]/10">
                      <User className="w-5 h-5 text-[#00b4ff]/60" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-gradient-primary">{segment.speakerName}</span>
                        <Badge variant="outline" className="text-[10px] px-2.5 bg-[#00b4ff]/5 text-[#00b4ff]/60 border-[#00b4ff]/15 rounded-lg">
                          {segment.speakerRole}
                        </Badge>
                        {segment.isEdited && (
                          <Badge variant="outline" className="text-[10px] px-2.5 bg-yellow-500/5 text-yellow-400 border-yellow-500/20 rounded-lg">
                            <Edit3 className="w-2.5 h-2.5 mr-1" />Modifié
                          </Badge>
                        )}
                        {segment.isValidated && (
                          <Badge variant="outline" className="text-[10px] px-2.5 bg-green-500/5 text-green-400 border-green-500/20 rounded-lg">
                            <CheckCircle2 className="w-2.5 h-2.5 mr-1" />Validé
                          </Badge>
                        )}
                      </div>

                      {editingId === segment.id ? (
                        /* Edit mode - polished */
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-3"
                        >
                          <div className="relative">
                            <Textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="bg-[#060d1a]/80 border-[#00b4ff]/15 text-white min-h-[100px] sm:min-h-[140px] rounded-xl focus:border-[#00b4ff]/40 focus:ring-1 focus:ring-[#00b4ff]/20 transition-all duration-200 placeholder:text-[#c0c0c0]/30 resize-none"
                              placeholder="Saisissez le texte corrigé..."
                            />
                            <div className="absolute bottom-3 right-3 text-[10px] text-[#c0c0c0]/30">
                              {editText.length} car.
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSave(segment.id)}
                              className="btn-teravox rounded-xl h-9 px-4"
                            >
                              <Save className="w-3.5 h-3.5 mr-1.5" /> Sauvegarder
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleCancel}
                              className="border-[#00b4ff]/15 text-[#c0c0c0]/60 rounded-xl hover:bg-[#00b4ff]/5 hover:text-[#c0c0c0]/80 h-9 px-4"
                            >
                              <X className="w-3.5 h-3.5 mr-1.5" /> Annuler
                            </Button>
                          </div>
                        </motion.div>
                      ) : (
                        /* Read mode with hover effect */
                        <div className="group bg-[#0a1628]/50 rounded-xl p-4 border border-[#00b4ff]/5 transition-all duration-200 hover:bg-[#0a1628]/70 hover:border-[#00b4ff]/10 cursor-default">
                          <p className="text-sm text-[#e0e0e0]/80 leading-relaxed whitespace-pre-wrap">
                            {segment.translatedText}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    {editingId !== segment.id && (
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          onClick={() => handleEdit(segment.id, segment.translatedText)}
                          className="p-2 rounded-xl text-[#c0c0c0]/30 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all duration-200"
                          title="Modifier"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {segment.isValidated ? (
                          <button
                            onClick={() => handleInvalidate(segment.id)}
                            className="p-2 rounded-xl text-green-400 hover:text-yellow-400 hover:bg-yellow-400/10 transition-all duration-200"
                            title="Invalider"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleValidate(segment.id)}
                            className="p-2 rounded-xl text-[#c0c0c0]/30 hover:text-green-400 hover:bg-green-400/10 transition-all duration-200"
                            title="Valider"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {segment.isEdited && (
                          <button
                            onClick={() => handleReset(segment.id, segment.originalText)}
                            className="p-2 rounded-xl text-[#c0c0c0]/30 hover:text-orange-400 hover:bg-orange-400/10 transition-all duration-200"
                            title="Réinitialiser"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

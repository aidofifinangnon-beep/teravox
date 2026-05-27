'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore, type Dossier } from '@/store/teravox-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FolderOpen, Plus, Trash2, Edit3, MapPin, Calendar, User, Users, FileText, Check, X,
  Clock, BarChart3, FileCheck
} from 'lucide-react'

export default function DossierTab() {
  const { dossiers, addDossier, setActiveDossier, activeDossier, updateDossier, deleteDossier,
    activeProjectId, createNewProject, saveCurrentProject } = useTeravoxStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    numero: '',
    nom: '',
    date: new Date().toISOString().split('T')[0],
    lieu: '',
    informationsParties: '',
    informationsExpert: '',
    historique: ''
  })

  const resetForm = () => {
    setForm({
      numero: '',
      nom: '',
      date: new Date().toISOString().split('T')[0],
      lieu: '',
      informationsParties: '',
      informationsExpert: '',
      historique: ''
    })
    setShowForm(false)
    setEditingId(null)
  }

  const handleSubmit = () => {
    const numero = form.numero || `EXP-${new Date().getFullYear()}-${String(dossiers.length + 1).padStart(3, '0')}`
    if (!form.nom) return

    if (editingId) {
      updateDossier(editingId, { ...form, numero })
      saveCurrentProject()
    } else {
      const newDossier: Dossier = {
        id: crypto.randomUUID(),
        ...form,
        numero,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      // Auto-create a project for this dossier if no project exists
      // Pass the dossier to createNewProject so it doesn't get wiped
      if (!activeProjectId) {
        createNewProject(form.nom, newDossier)
      } else {
        addDossier(newDossier)
        setActiveDossier(newDossier)
        saveCurrentProject()
      }
    }
    resetForm()
  }

  const handleEdit = (dossier: Dossier) => {
    setForm({
      numero: dossier.numero,
      nom: dossier.nom,
      date: dossier.date,
      lieu: dossier.lieu,
      informationsParties: dossier.informationsParties,
      informationsExpert: dossier.informationsExpert,
      historique: dossier.historique
    })
    setEditingId(dossier.id)
    setShowForm(true)
  }

  const generateNumero = () => {
    const year = new Date().getFullYear()
    const num = String(dossiers.length + 1).padStart(3, '0')
    setForm(prev => ({ ...prev, numero: `EXP-${year}-${num}` }))
  }

  const formatTimestamp = (date: Date) => {
    const d = new Date(date)
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header with gradient accent */}
      <div className="relative overflow-hidden rounded-2xl glass-card-premium p-6 pb-5">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0066ff]/10 via-[#8b5cf6]/5 to-transparent pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0066ff] via-[#00b4ff] to-[#8b5cf6] opacity-60" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading text-gradient-primary flex items-center gap-2 sm:gap-3">
              <FolderOpen className="w-4 h-4 sm:w-6 sm:h-6 text-[#00b4ff]" />
              Dossiers de travail
            </h1>
            <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">
              Créez et gérez vos dossiers d&apos;expertise topographique
            </p>
          </div>
          <Button
            onClick={() => { resetForm(); setShowForm(true) }}
            className="btn-teravox rounded-xl shadow-lg shadow-[#00b4ff]/20"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau dossier
          </Button>
        </div>
      </div>

      {/* Stat bar */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card-premium rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#00b4ff]/10 flex items-center justify-center shrink-0">
            <FolderOpen className="w-5 h-5 text-[#00b4ff]" />
          </div>
          <div>
            <p className="text-sm sm:text-lg font-bold text-white">{dossiers.length}</p>
            <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Dossiers</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card-premium rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#10b981]/10 flex items-center justify-center shrink-0">
            <FileCheck className="w-5 h-5 text-[#10b981]" />
          </div>
          <div>
            <p className="text-sm sm:text-lg font-bold text-white">{activeDossier ? 1 : 0}</p>
            <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Actif</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card-premium rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5 text-[#8b5cf6]" />
          </div>
          <div>
            <p className="text-sm sm:text-lg font-bold text-white">
              {dossiers.filter(d => d.lieu).length}
            </p>
            <p className="text-[10px] text-[#c0c0c0]/40 uppercase tracking-wider">Localisés</p>
          </div>
        </motion.div>
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="glass-card-premium rounded-2xl border-[#00b4ff]/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2 font-heading">
                  {editingId ? <Edit3 className="w-5 h-5 text-[#00b4ff]" /> : <Plus className="w-5 h-5 text-[#00b4ff]" />}
                  {editingId ? 'Modifier le dossier' : 'Créer un nouveau dossier'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Section: Informations générales */}
                <div>
                  <p className="text-xs font-semibold text-[#00b4ff]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    Informations générales
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Numéro du dossier
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          value={form.numero}
                          onChange={(e) => setForm(prev => ({ ...prev, numero: e.target.value }))}
                          placeholder="EXP-2026-001"
                          className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 rounded-xl"
                        />
                        <Button variant="outline" size="sm" onClick={generateNumero} className="border-[#00b4ff]/20 text-[#00b4ff] hover:bg-[#00b4ff]/10 shrink-0 rounded-xl">
                          Auto
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <FolderOpen className="w-4 h-4" /> Nom du dossier
                      </Label>
                      <Input
                        value={form.nom}
                        onChange={(e) => setForm(prev => ({ ...prev, nom: e.target.value }))}
                        placeholder="Litige foncier Cotonou"
                        className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="divider-glow" />

                {/* Section: Date et lieu */}
                <div>
                  <p className="text-xs font-semibold text-[#8b5cf6]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    Date et lieu
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Date
                      </Label>
                      <Input
                        type="date"
                        value={form.date}
                        onChange={(e) => setForm(prev => ({ ...prev, date: e.target.value }))}
                        className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white focus:border-[#00b4ff]/50 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Lieu
                      </Label>
                      <Input
                        value={form.lieu}
                        onChange={(e) => setForm(prev => ({ ...prev, lieu: e.target.value }))}
                        placeholder="Cotonou, Bénin"
                        className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="divider-glow" />

                {/* Section: Parties et expert */}
                <div>
                  <p className="text-xs font-semibold text-[#10b981]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Users className="w-3.5 h-3.5" />
                    Parties et expert
                  </p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <Users className="w-4 h-4" /> Informations des parties
                      </Label>
                      <Textarea
                        value={form.informationsParties}
                        onChange={(e) => setForm(prev => ({ ...prev, informationsParties: e.target.value }))}
                        placeholder="Demandeur: M. AHOUSSOU Jean — Défendeur: Mme. DOSSOU Marie..."
                        className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 min-h-[80px] rounded-xl"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                        <User className="w-4 h-4" /> Informations de l&apos;expert
                      </Label>
                      <Textarea
                        value={form.informationsExpert}
                        onChange={(e) => setForm(prev => ({ ...prev, informationsExpert: e.target.value }))}
                        placeholder="Expert: M. HOUNKPE François, Topographe géomètre..."
                        className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 min-h-[80px] rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="divider-glow" />

                {/* Section: Historique */}
                <div>
                  <p className="text-xs font-semibold text-[#f59e0b]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    Historique
                  </p>
                  <div className="space-y-2">
                    <Label className="text-[#c0c0c0]/70 flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Historique du dossier
                    </Label>
                    <Textarea
                      value={form.historique}
                      onChange={(e) => setForm(prev => ({ ...prev, historique: e.target.value }))}
                      placeholder="Résumé de l'historique du dossier..."
                      className="bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 min-h-[80px] rounded-xl"
                    />
                  </div>
                </div>

                <div className="divider-glow" />

                {/* Form actions */}
                <div className="flex gap-3 pt-2">
                  <Button onClick={handleSubmit} className="btn-teravox rounded-xl">
                    <Check className="w-4 h-4 mr-2" />
                    {editingId ? 'Mettre à jour' : 'Créer le dossier'}
                  </Button>
                  <Button variant="outline" onClick={resetForm} className="border-[#00b4ff]/20 text-[#c0c0c0]/60 hover:bg-[#00b4ff]/5 rounded-xl">
                    <X className="w-4 h-4 mr-2" />
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dossiers list */}
      {dossiers.length === 0 && !showForm ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 sm:py-20"
        >
          <div className="w-20 h-20 sm:w-28 sm:h-28 mx-auto mb-6 rounded-full bg-[#00b4ff]/5 flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#00b4ff]/10 to-[#8b5cf6]/10 animate-pulse" />
            <FolderOpen className="w-14 h-14 text-[#00b4ff]/30 animate-icon-float" style={{ '--float-y': '-12px', '--rotate-start': '0deg', '--rotate-end': '8deg', '--duration': '5s', '--delay': '0s' } as React.CSSProperties} />
          </div>
          <h3 className="text-sm sm:text-base font-semibold font-heading text-[#c0c0c0]/60 mb-2">Aucun dossier créé</h3>
          <p className="text-sm text-[#c0c0c0]/40 mb-6">
            Créez votre premier dossier d&apos;expertise pour commencer
          </p>
          <Button
            onClick={() => { resetForm(); setShowForm(true) }}
            className="btn-teravox rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Créer un dossier
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dossiers.map((dossier, index) => (
            <motion.div
              key={dossier.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.05, 0.3) }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className={`glass-card-premium rounded-2xl cursor-pointer transition-all duration-300 ${
                  activeDossier?.id === dossier.id
                    ? 'border-[#00b4ff]/50 bg-gradient-to-br from-[#0066ff]/8 via-[#00b4ff]/5 to-[#8b5cf6]/5 shadow-[0_0_30px_rgba(0,180,255,0.1)]'
                    : 'hover:border-[#00b4ff]/30'
                }`}
                onClick={() => { 
                  setActiveDossier(dossier)
                  // Ensure a project exists when selecting a dossier
                  if (!activeProjectId) {
                    createNewProject(dossier.nom, dossier)
                  } else {
                    saveCurrentProject()
                  }
                }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-white text-sm sm:text-base font-heading flex items-center gap-2">
                        {activeDossier?.id === dossier.id && (
                          <div className="w-2 h-2 rounded-full bg-[#00b4ff] animate-pulse" />
                        )}
                        {dossier.nom}
                      </CardTitle>
                      <p className="text-xs text-[#00b4ff]/60 mt-1">#{dossier.numero}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(dossier) }}
                        className="p-1.5 rounded-xl text-[#c0c0c0]/40 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteDossier(dossier.id); saveCurrentProject() }}
                        className="p-1.5 rounded-xl text-[#c0c0c0]/40 hover:text-red-400 hover:bg-red-400/10 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-[#c0c0c0]/50">
                      <Calendar className="w-3 h-3" />
                      {dossier.date}
                    </div>
                    <div className="flex items-center gap-1.5 text-[#c0c0c0]/50">
                      <MapPin className="w-3 h-3" />
                      {dossier.lieu || 'Non défini'}
                    </div>
                  </div>
                  {dossier.informationsParties && (
                    <p className="text-xs text-[#c0c0c0]/30 mt-2 line-clamp-2">
                      {dossier.informationsParties}
                    </p>
                  )}
                  <div className="mt-3 pt-2 border-t border-[#00b4ff]/5 flex items-center gap-1.5 text-[10px] text-[#c0c0c0]/25">
                    <Clock className="w-3 h-3" />
                    Dernière modification : {formatTimestamp(dossier.updatedAt)}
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

'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore, type WorkspaceTab } from '@/store/teravox-store'
import {
  LogOut, FolderOpen, Mic, FileText, Eye, Printer, BookOpen, Info,
  PanelLeftClose, PanelLeft, Plus, Save, Trash2, FolderSymlink, ChevronDown, X,
  Cloud, CloudOff, Check, Keyboard
} from 'lucide-react'
import DossierTab from './tabs/DossierTab'
import AudioTab from './tabs/AudioTab'
import TranscriptionTab from './tabs/TranscriptionTab'
import VisualizationTab from './tabs/VisualizationTab'
import PrintTab from './tabs/PrintTab'
import GuideTab from './tabs/GuideTab'
import AboutTab from './tabs/AboutTab'

const tabs: { id: WorkspaceTab; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'dossier', label: 'Dossier', icon: <FolderOpen className="w-4 h-4" />, color: 'text-blue-400' },
  { id: 'audio', label: 'Audio', icon: <Mic className="w-4 h-4" />, color: 'text-red-400' },
  { id: 'transcription', label: 'Transcriptions', icon: <FileText className="w-4 h-4" />, color: 'text-green-400' },
  { id: 'visualization', label: 'Visualisation', icon: <Eye className="w-4 h-4" />, color: 'text-cyan-400' },
  { id: 'print', label: 'Impression', icon: <Printer className="w-4 h-4" />, color: 'text-orange-400' },
  { id: 'guide', label: 'Guide', icon: <BookOpen className="w-4 h-4" />, color: 'text-purple-400' },
  { id: 'about', label: 'À propos', icon: <Info className="w-4 h-4" />, color: 'text-[#00b4ff]' },
]

export default function Workspace() {
  const {
    activeTab, setActiveTab, user, setUser, setCurrentPage, activeDossier,
    sidebarVisible, setSidebarVisible, toggleSidebar,
    projects, activeProjectId, saveCurrentProject, createNewProject,
    deleteProject, loadProject
  } = useTeravoxStore()

  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [showNewProjectModal, setShowNewProjectModal] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [showSaveIndicator, setShowSaveIndicator] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)

  const activeProject = useMemo(
    () => projects.find(p => p.id === activeProjectId),
    [projects, activeProjectId]
  )

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeProjectId) {
        saveCurrentProject()
        setLastSaved(new Date())
        setShowSaveIndicator(true)
        setTimeout(() => setShowSaveIndicator(false), 2000)
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [activeProjectId, saveCurrentProject])

  const handleSave = useCallback(() => {
    saveCurrentProject()
    setLastSaved(new Date())
    setShowSaveIndicator(true)
    setTimeout(() => setShowSaveIndicator(false), 2000)
  }, [saveCurrentProject])

  const handleLogout = () => {
    setUser(null)
    setCurrentPage('landing')
  }

  const handleNewProject = () => {
    if (!newProjectName.trim()) return
    createNewProject(newProjectName.trim())
    setNewProjectName('')
    setShowNewProjectModal(false)
    setShowProjectDropdown(false)
  }

  const handleSwitchProject = (projectId: string) => {
    loadProject(projectId)
    setShowProjectDropdown(false)
  }

  const handleDeleteProject = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation()
    if (projects.length <= 1) {
      alert('Vous devez avoir au moins un projet.')
      return
    }
    if (confirm('Supprimer ce projet et toutes ses données ?')) {
      deleteProject(projectId)
    }
  }

  // Keyboard shortcuts
  const handleKeyboard = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 's':
          e.preventDefault()
          handleSave()
          break
        case '1': e.preventDefault(); setActiveTab('dossier'); break
        case '2': e.preventDefault(); setActiveTab('audio'); break
        case '3': e.preventDefault(); setActiveTab('transcription'); break
        case '4': e.preventDefault(); setActiveTab('visualization'); break
        case '5': e.preventDefault(); setActiveTab('print'); break
        case '6': e.preventDefault(); setActiveTab('guide'); break
        case '7': e.preventDefault(); setActiveTab('about'); break
        case 'b':
          e.preventDefault()
          toggleSidebar()
          break
      }
    }
    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
      const target = e.target as HTMLElement
      if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
        setShowShortcuts(prev => !prev)
      }
    }
  }, [setActiveTab, toggleSidebar, handleSave])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [handleKeyboard])

  const renderTab = () => {
    switch (activeTab) {
      case 'dossier': return <DossierTab />
      case 'audio': return <AudioTab />
      case 'transcription': return <TranscriptionTab />
      case 'visualization': return <VisualizationTab />
      case 'print': return <PrintTab />
      case 'guide': return <GuideTab />
      case 'about': return <AboutTab />
      default: return <DossierTab />
    }
  }

  return (
    <div className="min-h-screen bg-[#060d1a] bg-mesh flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-50 glass-effect border-b border-[#00b4ff]/10">
        <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 h-14 sm:h-16">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Menu toggle */}
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-xl text-[#c0c0c0]/60 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all active:scale-95"
              title={sidebarVisible ? 'Masquer le menu (Ctrl+B)' : 'Afficher le menu (Ctrl+B)'}
            >
              {sidebarVisible ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
            </button>

            {/* Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <img src="/teravox-logo.png" alt="TERAVOX" className="w-7 h-7 sm:w-8 sm:h-8 object-contain" />
              <span className="text-base sm:text-lg font-bold font-heading text-gradient-primary hidden sm:inline font-display">
                TERAVOX AI
              </span>
            </div>

            {/* Project selector */}
            <div className="relative ml-2">
              <button
                onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00b4ff]/8 border border-[#00b4ff]/15 hover:border-[#00b4ff]/30 text-sm transition-all"
              >
                <FolderSymlink className="w-3.5 h-3.5 text-[#00b4ff]/70" />
                <span className="text-[#00b4ff]/80 max-w-[120px] truncate hidden sm:inline">
                  {activeProject?.name || 'Aucun projet'}
                </span>
                <ChevronDown className={`w-3 h-3 text-[#00b4ff]/50 transition-transform ${showProjectDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Project dropdown */}
              <AnimatePresence>
                {showProjectDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-1 w-56 glass-card-premium rounded-xl shadow-xl shadow-black/30 z-50 overflow-hidden"
                  >
                    <div className="p-2 border-b border-[#00b4ff]/10">
                      <p className="text-xs text-[#c0c0c0]/40 px-2 py-1">Mes projets</p>
                    </div>
                    <div className="max-h-60 overflow-y-auto teravox-scroll p-1">
                      {projects.map(project => (
                        <button
                          key={project.id}
                          onClick={() => handleSwitchProject(project.id)}
                          className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${
                            project.id === activeProjectId
                              ? 'bg-[#00b4ff]/15 text-[#00b4ff] border border-[#00b4ff]/20'
                              : 'text-[#c0c0c0]/60 hover:bg-[#00b4ff]/5 hover:text-[#c0c0c0]/80'
                          }`}
                        >
                          <FolderSymlink className="w-4 h-4 shrink-0" />
                          <div className="flex-1 min-w-0 text-left">
                            <p className="truncate">{project.name}</p>
                            <p className="text-[10px] text-[#c0c0c0]/30">
                              {project.transcriptions.length} trans. · {new Date(project.updatedAt).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          {projects.length > 1 && project.id !== activeProjectId && (
                            <button
                              onClick={(e) => handleDeleteProject(e, project.id)}
                              className="p-1 rounded-lg text-[#c0c0c0]/30 hover:text-red-400 hover:bg-red-400/10 transition-all shrink-0"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          {project.id === activeProjectId && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#00b4ff] shrink-0 animate-pulse" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="p-2 border-t border-[#00b4ff]/10">
                      <button
                        onClick={() => { setShowNewProjectModal(true); setShowProjectDropdown(false) }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#00b4ff]/70 hover:bg-[#00b4ff]/10 hover:text-[#00b4ff] transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        Nouveau projet
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Save button with indicator */}
            <div className="relative">
              <button
                id="save-btn"
                onClick={handleSave}
                className="p-2 rounded-xl text-[#c0c0c0]/40 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all active:scale-95"
                title="Sauvegarder (Ctrl+S)"
              >
                <Save className="w-5 h-5" />
              </button>
              <AnimatePresence>
                {showSaveIndicator && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.8 }}
                    className="absolute top-full right-0 mt-1 px-2 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-[10px] text-green-400 whitespace-nowrap z-10"
                  >
                    <Check className="w-3 h-3 inline mr-1" />Sauvegardé
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auto-save status */}
            {lastSaved && (
              <div className="hidden md:flex items-center gap-1.5 text-[10px] text-[#c0c0c0]/30">
                <Cloud className="w-3 h-3" />
                <span>{lastSaved.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            )}

            {/* Shortcuts button */}
            <button
              onClick={() => setShowShortcuts(!showShortcuts)}
              className="p-2 rounded-xl text-[#c0c0c0]/30 hover:text-[#8b5cf6] hover:bg-[#8b5cf6]/10 transition-all active:scale-95"
              title="Raccourcis clavier (?)"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {/* Active dossier indicator */}
            {activeDossier && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#00b4ff]/10 border border-[#00b4ff]/20">
                <FolderOpen className="w-4 h-4 text-[#00b4ff]" />
                <span className="text-sm text-[#00b4ff]/80 max-w-[150px] truncate">{activeDossier.nom}</span>
                <span className="text-xs text-[#c0c0c0]/40">#{activeDossier.numero}</span>
              </div>
            )}

            {/* User info */}
            <div className="hidden sm:block text-right">
              <p className="text-sm text-[#e0e0e0]/80">{user?.name || 'Utilisateur'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-[#c0c0c0]/40 hover:text-red-400 hover:bg-red-400/10 transition-all active:scale-95"
              title="Déconnexion"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile dossier indicator */}
        {activeDossier && (
          <div className="flex md:hidden items-center gap-2 px-3 pb-2">
            <FolderOpen className="w-3 h-3 text-[#00b4ff]" />
            <span className="text-xs text-[#00b4ff]/70 truncate">{activeDossier.nom}</span>
          </div>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarVisible && (
            <motion.aside
              className="h-full z-40 w-56 sm:w-60 shrink-0 border-r border-[#00b4ff]/10 bg-gradient-to-b from-[#0a1628]/90 to-[#060d1a]/90 backdrop-blur-sm overflow-y-auto teravox-scroll sm:relative absolute inset-y-0 left-0"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 224, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              style={{ maxWidth: '224px' }}
            >
              {/* Project info */}
              {activeProject && (
                <div className="p-3 border-b border-[#00b4ff]/10">
                  <div className="flex items-center gap-2">
                    <FolderSymlink className="w-4 h-4 text-[#00b4ff]/60" />
                    <p className="text-sm font-medium text-[#00b4ff]/80 truncate">{activeProject.name}</p>
                  </div>
                  <p className="text-[10px] text-[#c0c0c0]/30 mt-1">
                    {activeProject.transcriptions.length} transcription{activeProject.transcriptions.length !== 1 ? 's' : ''} · {activeProject.speakers.length} locuteur{activeProject.speakers.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}

              <nav className="p-2 sm:p-3 space-y-0.5">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium
                      transition-all duration-150 active:scale-[0.98]
                      ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-[#0066ff]/20 to-[#8b5cf6]/10 text-[#00b4ff] border border-[#00b4ff]/20 shadow-sm shadow-[#00b4ff]/5'
                        : 'text-[#c0c0c0]/50 hover:text-[#c0c0c0]/80 hover:bg-[#00b4ff]/5'
                      }
                    `}
                  >
                    <span className={activeTab === tab.id ? tab.color : ''}>{tab.icon}</span>
                    <span className="truncate">{tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-[#00b4ff] shrink-0"
                      />
                    )}
                  </button>
                ))}
              </nav>

              {/* Sidebar footer with shortcuts hint */}
              <div className="p-3 mt-auto border-t border-[#00b4ff]/10">
                <p className="text-[10px] text-[#c0c0c0]/25 flex items-center gap-1.5">
                  <Keyboard className="w-3 h-3" /> Appuyez sur ? pour les raccourcis
                </p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto teravox-scroll min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="p-3 sm:p-4 md:p-6 lg:p-8"
            >
              {renderTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <div className="sm:hidden sticky bottom-0 z-50 glass-effect border-t border-[#00b4ff]/10 safe-bottom">
        <div className="flex items-center justify-around py-1 px-0.5 overflow-x-auto">
          {tabs.slice(0, 5).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-xl transition-all active:scale-95 min-w-0 ${
                activeTab === tab.id
                  ? 'text-[#00b4ff]'
                  : 'text-[#c0c0c0]/40'
              }`}
            >
              <span className="w-4 h-4 flex items-center justify-center">{tab.icon}</span>
              <span className="text-[8px] leading-tight truncate max-w-[52px]">{tab.label}</span>
            </button>
          ))}
          <button
            onClick={toggleSidebar}
            className="flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-xl text-[#c0c0c0]/40 transition-all active:scale-95 min-w-0"
          >
            <PanelLeft className="w-4 h-4" />
            <span className="text-[8px] leading-tight">Plus</span>
          </button>
        </div>
      </div>

      {/* New Project Modal */}
      <AnimatePresence>
        {showNewProjectModal && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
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
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold font-heading text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#00b4ff]" />
                  Nouveau projet
                </h3>
                <button onClick={() => setShowNewProjectModal(false)} className="p-1.5 rounded-xl text-[#c0c0c0]/40 hover:text-white hover:bg-white/5 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-[#c0c0c0]/70">Nom du projet</label>
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleNewProject()}
                    placeholder="Ex: Expertise foncière Cotonou 2026"
                    className="w-full px-4 py-3 rounded-xl bg-[#0a1628]/80 border border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 focus:outline-none transition-all"
                    autoFocus
                  />
                </div>

                <p className="text-xs text-[#c0c0c0]/30">
                  Le projet actuel sera sauvegardé automatiquement avant de changer.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={handleNewProject}
                    disabled={!newProjectName.trim()}
                    className="flex-1 px-4 py-3 rounded-xl btn-teravox font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Créer le projet
                  </button>
                  <button
                    onClick={() => setShowNewProjectModal(false)}
                    className="px-4 py-3 rounded-xl border border-[#00b4ff]/20 text-[#c0c0c0]/60 hover:bg-[#00b4ff]/5 transition-all"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Modal */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              className="glass-card-premium rounded-2xl p-6 w-full max-w-md"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold font-heading text-white flex items-center gap-2">
                  <Keyboard className="w-5 h-5 text-[#8b5cf6]" />
                  Raccourcis clavier
                </h3>
                <button onClick={() => setShowShortcuts(false)} className="p-1.5 rounded-xl text-[#c0c0c0]/40 hover:text-white hover:bg-white/5 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { keys: 'Ctrl + S', desc: 'Sauvegarder le projet' },
                  { keys: 'Ctrl + B', desc: 'Basculer le menu latéral' },
                  { keys: 'Ctrl + 1-7', desc: 'Naviguer entre les onglets' },
                  { keys: '?', desc: 'Afficher les raccourcis' },
                ].map((shortcut) => (
                  <div key={shortcut.keys} className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#0a1628]/40">
                    <span className="text-sm text-[#c0c0c0]/60">{shortcut.desc}</span>
                    <kbd className="px-2 py-0.5 rounded-lg bg-[#00b4ff]/10 border border-[#00b4ff]/20 text-xs text-[#00b4ff]/80 font-mono">
                      {shortcut.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { create } from 'zustand'

export type AppPage = 'landing' | 'login' | 'workspace'
export type WorkspaceTab = 'dossier' | 'audio' | 'transcription' | 'visualization' | 'print' | 'guide' | 'about'

export type SpeakerRole = 'Expert' | 'Demandeur' | 'Défendeur' | 'Témoin' | 'Conseiller' | 'Autre'
export type AudioLanguage = 'Français'

export interface Speaker {
  id: string
  role: SpeakerRole
  customTitle?: string
  name: string
}

export interface AudioFile {
  id: string
  name: string
  file?: File
  url?: string
  speakerId: string
  speakerRole: SpeakerRole
  duration: number
  format: string
  language: AudioLanguage
  uploadedAt: Date
  status: 'pending' | 'processing' | 'completed' | 'error'
  progress: number
  errorMessage?: string
}

export interface TranscriptionSegment {
  id: string
  audioId: string
  speakerId: string
  speakerRole: SpeakerRole
  speakerName: string
  startTime: number
  endTime: number
  originalText: string
  translatedText: string
  language: string
  isEdited: boolean
  isValidated: boolean
}

export interface Dossier {
  id: string
  numero: string
  nom: string
  date: string
  lieu: string
  informationsParties: string
  informationsExpert: string
  historique: string
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  name: string
  firstName: string
  lastName: string
  email: string
  password: string
  secretCode: string
}

// ============ PROJECT DATA ============
// A project contains all data for one case/expertise
export interface ProjectData {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  dossier: Dossier | null
  speakers: Speaker[]
  audioFileMetas: AudioFileMeta[] // metadata only (no blobs)
  transcriptions: TranscriptionSegment[]
}

export interface AudioFileMeta {
  id: string
  name: string
  speakerId: string
  speakerRole: SpeakerRole
  duration: number
  format: string
  language: AudioLanguage
  uploadedAt: string
  status: 'pending' | 'processing' | 'completed' | 'error'
}

// ============ STORAGE KEYS ============
const USERS_STORAGE_KEY = 'teravox_users'
const CURRENT_USER_KEY = 'teravox_current_user'
const PROJECTS_STORAGE_KEY = 'teravox_projects'

// ============ STORAGE HELPERS ============
function loadUsersFromStorage(): User[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(USERS_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveUsersToStorage(users: User[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
  } catch {}
}

function loadCurrentUserFromStorage(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

function saveCurrentUserToStorage(user: User | null) {
  if (typeof window === 'undefined') return
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(CURRENT_USER_KEY)
    }
  } catch {}
}

function loadProjectsFromStorage(userId: string): ProjectData[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(`${PROJECTS_STORAGE_KEY}_${userId}`)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveProjectsToStorage(userId: string, projects: ProjectData[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(`${PROJECTS_STORAGE_KEY}_${userId}`, JSON.stringify(projects))
  } catch {}
}

// ============ SERIALIZATION HELPERS ============
function audioFileToMeta(af: AudioFile): AudioFileMeta {
  return {
    id: af.id,
    name: af.name,
    speakerId: af.speakerId,
    speakerRole: af.speakerRole,
    duration: af.duration,
    format: af.format,
    language: af.language,
    uploadedAt: af.uploadedAt instanceof Date ? af.uploadedAt.toISOString() : String(af.uploadedAt),
    status: af.status,
  }
}

function metaToAudioFile(meta: AudioFileMeta): AudioFile {
  return {
    id: meta.id,
    name: meta.name,
    speakerId: meta.speakerId,
    speakerRole: meta.speakerRole,
    duration: meta.duration,
    format: meta.format,
    language: meta.language,
    uploadedAt: new Date(meta.uploadedAt),
    status: meta.status,
    progress: 100,
  }
}

// ============ STORE INTERFACE ============
interface TeravoxState {
  // Navigation
  currentPage: AppPage
  setCurrentPage: (page: AppPage) => void

  // Auth
  user: User | null
  setUser: (user: User | null) => void
  isAuthenticated: boolean
  registeredUsers: User[]
  registerUser: (user: User) => void
  login: (email: string, password: string) => boolean
  loginWithSecretCode: (secretCode: string) => boolean
  logout: () => void
  restoreSession: () => void

  // Workspace
  activeTab: WorkspaceTab
  setActiveTab: (tab: WorkspaceTab) => void
  sidebarVisible: boolean
  setSidebarVisible: (visible: boolean) => void
  toggleSidebar: () => void

  // Project management
  projects: ProjectData[]
  activeProjectId: string | null
  saveCurrentProject: () => void
  loadProject: (projectId: string) => void
  createNewProject: (name: string, initialDossier?: Dossier) => string
  deleteProject: (projectId: string) => void
  renameProject: (projectId: string, newName: string) => void

  // Dossier (current project)
  dossiers: Dossier[]
  activeDossier: Dossier | null
  addDossier: (dossier: Dossier) => void
  updateDossier: (id: string, data: Partial<Dossier>) => void
  setActiveDossier: (dossier: Dossier | null) => void
  deleteDossier: (id: string) => void

  // Speakers
  speakers: Speaker[]
  addSpeaker: (speaker: Speaker) => void
  removeSpeaker: (id: string) => void

  // Audio
  audioFiles: AudioFile[]
  addAudioFile: (file: AudioFile) => void
  updateAudioFile: (id: string, data: Partial<AudioFile>) => void
  deleteAudioFile: (id: string) => void

  // Transcriptions
  transcriptions: TranscriptionSegment[]
  addTranscription: (segment: TranscriptionSegment) => void
  updateTranscription: (id: string, data: Partial<TranscriptionSegment>) => void
  deleteTranscription: (id: string) => void
  setTranscriptions: (segments: TranscriptionSegment[]) => void

  // Recording
  isRecording: boolean
  setIsRecording: (recording: boolean) => void
  recordingSpeaker: SpeakerRole | null
  setRecordingSpeaker: (role: SpeakerRole | null) => void
  recordingCustomTitle: string
  setRecordingCustomTitle: (title: string) => void
  selectedLanguage: AudioLanguage
  setSelectedLanguage: (lang: AudioLanguage) => void

  // Internal
  _autoSaveTimer: ReturnType<typeof setTimeout> | null
}

export const useTeravoxStore = create<TeravoxState>((set, get) => ({
  // Navigation
  currentPage: 'landing',
  setCurrentPage: (page) => set({ currentPage: page }),

  // Auth
  user: null,
  setUser: (user) => {
    set({ user, isAuthenticated: !!user })
    saveCurrentUserToStorage(user)
  },
  isAuthenticated: false,
  registeredUsers: [],
  registerUser: (user) => {
    const updated = [...get().registeredUsers, user]
    set({ registeredUsers: updated })
    saveUsersToStorage(updated)
  },
  login: (email, password) => {
    const state = get()
    const found = state.registeredUsers.find(u => u.email === email && u.password === password)
    if (found) {
      set({ user: found, isAuthenticated: true })
      saveCurrentUserToStorage(found)
      return true
    }
    return false
  },
  loginWithSecretCode: (secretCode) => {
    const state = get()
    const found = state.registeredUsers.find(u => u.secretCode === secretCode)
    if (found) {
      set({ user: found, isAuthenticated: true })
      saveCurrentUserToStorage(found)
      return true
    }
    return false
  },
  logout: () => {
    // Save current project before logout
    get().saveCurrentProject()
    set({ user: null, isAuthenticated: false })
    saveCurrentUserToStorage(null)
  },
  restoreSession: () => {
    const users = loadUsersFromStorage()
    const currentUser = loadCurrentUserFromStorage()
    set({
      registeredUsers: users,
      user: currentUser,
      isAuthenticated: !!currentUser,
    })
    // Load projects for the current user
    if (currentUser) {
      const projects = loadProjectsFromStorage(currentUser.id)
      set({ projects })
      // Load the last active project if any
      if (projects.length > 0) {
        // Find the most recently updated project
        const sorted = [...projects].sort((a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        get().loadProject(sorted[0].id)
      }
    }
  },

  // Workspace
  activeTab: 'dossier',
  setActiveTab: (tab) => set({ activeTab: tab }),
  sidebarVisible: true,
  setSidebarVisible: (visible) => set({ sidebarVisible: visible }),
  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),

  // ============ PROJECT MANAGEMENT ============
  projects: [],
  activeProjectId: null,
  _autoSaveTimer: null,

  saveCurrentProject: () => {
    const state = get()
    if (!state.user || !state.activeProjectId) return

    const projectId = state.activeProjectId
    const projectIndex = state.projects.findIndex(p => p.id === projectId)

    const projectData: ProjectData = {
      id: projectId,
      name: projectIndex >= 0 ? state.projects[projectIndex].name : (state.activeDossier?.nom || 'Projet sans nom'),
      createdAt: projectIndex >= 0 ? state.projects[projectIndex].createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dossier: state.activeDossier,
      speakers: state.speakers,
      audioFileMetas: state.audioFiles.map(audioFileToMeta),
      transcriptions: state.transcriptions,
    }

    let updatedProjects: ProjectData[]
    if (projectIndex >= 0) {
      updatedProjects = [...state.projects]
      updatedProjects[projectIndex] = projectData
    } else {
      updatedProjects = [...state.projects, projectData]
    }

    set({ projects: updatedProjects })
    saveProjectsToStorage(state.user.id, updatedProjects)
    console.log(`[Project] Saved project "${projectData.name}" (${projectId})`)
  },

  loadProject: (projectId: string) => {
    const state = get()
    // Save current project first
    if (state.activeProjectId && state.activeProjectId !== projectId) {
      state.saveCurrentProject()
    }

    const project = state.projects.find(p => p.id === projectId)
    if (!project) return

    set({
      activeProjectId: projectId,
      activeDossier: project.dossier,
      speakers: project.speakers,
      audioFiles: project.audioFileMetas.map(metaToAudioFile),
      transcriptions: project.transcriptions,
      dossiers: project.dossier ? [project.dossier] : [],
    })
    console.log(`[Project] Loaded project "${project.name}" (${projectId})`)
  },

  createNewProject: (name: string, initialDossier?: Dossier) => {
    const state = get()
    // Save current project first
    state.saveCurrentProject()

    const projectId = crypto.randomUUID()
    const now = new Date().toISOString()

    const newProject: ProjectData = {
      id: projectId,
      name,
      createdAt: now,
      updatedAt: now,
      dossier: initialDossier || null,
      speakers: [],
      audioFileMetas: [],
      transcriptions: [],
    }

    const updatedProjects = [...state.projects, newProject]
    set({
      projects: updatedProjects,
      activeProjectId: projectId,
      activeDossier: initialDossier || null,
      dossiers: initialDossier ? [initialDossier] : [],
      speakers: [],
      audioFiles: [],
      transcriptions: [],
    })

    if (state.user) {
      saveProjectsToStorage(state.user.id, updatedProjects)
    }

    console.log(`[Project] Created new project "${name}" (${projectId})` + (initialDossier ? ` with dossier "${initialDossier.nom}"` : ''))
    return projectId
  },

  deleteProject: (projectId: string) => {
    const state = get()
    const updatedProjects = state.projects.filter(p => p.id !== projectId)

    if (state.activeProjectId === projectId) {
      // If deleting the active project, switch to another or clear
      if (updatedProjects.length > 0) {
        set({ projects: updatedProjects })
        state.loadProject(updatedProjects[0].id)
      } else {
        set({
          projects: updatedProjects,
          activeProjectId: null,
          activeDossier: null,
          dossiers: [],
          speakers: [],
          audioFiles: [],
          transcriptions: [],
        })
      }
    } else {
      set({ projects: updatedProjects })
    }

    if (state.user) {
      saveProjectsToStorage(state.user.id, updatedProjects)
    }
  },

  renameProject: (projectId: string, newName: string) => {
    const state = get()
    const updatedProjects = state.projects.map(p =>
      p.id === projectId ? { ...p, name: newName, updatedAt: new Date().toISOString() } : p
    )
    set({ projects: updatedProjects })
    if (state.user) {
      saveProjectsToStorage(state.user.id, updatedProjects)
    }
  },

  // ============ DOSSIER ============
  dossiers: [],
  activeDossier: null,
  addDossier: (dossier) => {
    set((state) => ({ dossiers: [...state.dossiers, dossier] }))
    // Auto-save after data change
    scheduleAutoSave(get)
  },
  updateDossier: (id, data) => {
    set((state) => ({
      dossiers: state.dossiers.map((d) => d.id === id ? { ...d, ...data } : d),
      activeDossier: state.activeDossier?.id === id ? { ...state.activeDossier, ...data } : state.activeDossier
    }))
    scheduleAutoSave(get)
  },
  setActiveDossier: (dossier) => {
    set({ activeDossier: dossier })
    scheduleAutoSave(get)
  },
  deleteDossier: (id) => {
    set((state) => ({
      dossiers: state.dossiers.filter((d) => d.id !== id),
      activeDossier: state.activeDossier?.id === id ? null : state.activeDossier
    }))
    scheduleAutoSave(get)
  },

  // ============ SPEAKERS ============
  speakers: [],
  addSpeaker: (speaker) => {
    set((state) => ({ speakers: [...state.speakers, speaker] }))
    scheduleAutoSave(get)
  },
  removeSpeaker: (id) => {
    set((state) => ({ speakers: state.speakers.filter((s) => s.id !== id) }))
    scheduleAutoSave(get)
  },

  // ============ AUDIO ============
  audioFiles: [],
  addAudioFile: (file) => {
    set((state) => ({ audioFiles: [...state.audioFiles, file] }))
    scheduleAutoSave(get)
  },
  updateAudioFile: (id, data) => {
    set((state) => ({
      audioFiles: state.audioFiles.map((f) => f.id === id ? { ...f, ...data } : f)
    }))
    scheduleAutoSave(get)
  },
  deleteAudioFile: (id) => {
    set((state) => ({
      audioFiles: state.audioFiles.filter((f) => f.id !== id)
    }))
    scheduleAutoSave(get)
  },

  // ============ TRANSCRIPTIONS ============
  transcriptions: [],
  addTranscription: (segment) => {
    set((state) => ({ transcriptions: [...state.transcriptions, segment] }))
    scheduleAutoSave(get)
  },
  updateTranscription: (id, data) => {
    set((state) => ({
      transcriptions: state.transcriptions.map((t) => t.id === id ? { ...t, ...data } : t)
    }))
    scheduleAutoSave(get)
  },
  deleteTranscription: (id) => {
    set((state) => ({
      transcriptions: state.transcriptions.filter((t) => t.id !== id)
    }))
    scheduleAutoSave(get)
  },
  setTranscriptions: (segments) => {
    set({ transcriptions: segments })
    scheduleAutoSave(get)
  },

  // ============ RECORDING ============
  isRecording: false,
  setIsRecording: (recording) => set({ isRecording: recording }),
  recordingSpeaker: null,
  setRecordingSpeaker: (role) => set({ recordingSpeaker: role }),
  recordingCustomTitle: '',
  setRecordingCustomTitle: (title) => set({ recordingCustomTitle: title }),
  selectedLanguage: 'Français' as AudioLanguage,
  setSelectedLanguage: (_lang: AudioLanguage) => set({ selectedLanguage: 'Français' as AudioLanguage }),
}))

// ============ AUTO-SAVE HELPER ============
let autoSaveTimer: ReturnType<typeof setTimeout> | null = null

function scheduleAutoSave(get: () => TeravoxState) {
  if (autoSaveTimer) clearTimeout(autoSaveTimer)
  autoSaveTimer = setTimeout(() => {
    const state = get()
    if (state.user && state.activeProjectId) {
      state.saveCurrentProject()
    }
    autoSaveTimer = null
  }, 2000) // Save 2 seconds after last change
}

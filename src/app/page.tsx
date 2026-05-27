'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useTeravoxStore } from '@/store/teravox-store'

// Preload components map for faster transitions
const pageLoader = {
  landing: () => import('@/components/teravox/LandingPage'),
  login: () => import('@/components/teravox/LoginPage'),
  workspace: () => import('@/components/teravox/Workspace'),
}

export default function Home() {
  const { currentPage, restoreSession, isAuthenticated } = useTeravoxStore()
  const [Page, setPage] = useState<React.ComponentType | null>(null)
  const [restored, setRestored] = useState(false)
  const restoreCalled = useRef(false)

  // Restore session from localStorage on first load
  useEffect(() => {
    if (!restoreCalled.current) {
      restoreCalled.current = true
      restoreSession()
      // Use microtask to avoid synchronous setState in effect
      queueMicrotask(() => setRestored(true))
    }
  }, [restoreSession])

  const loadPage = useCallback(async () => {
    if (!restored) return

    const currentPageState = useTeravoxStore.getState().currentPage
    const page = isAuthenticated && currentPageState === 'landing' ? 'workspace' : currentPageState

    const loader = pageLoader[page as keyof typeof pageLoader]
    if (loader) {
      const mod = await loader()
      setPage(() => mod.default)
    }
  }, [currentPage, restored, isAuthenticated])

  useEffect(() => {
    loadPage()
  }, [loadPage])

  // Preload other pages in the background for instant transitions
  useEffect(() => {
    if (!restored) return
    const timer = setTimeout(() => {
      Object.values(pageLoader).forEach(loader => loader())
    }, 2000)
    return () => clearTimeout(timer)
  }, [restored])

  if (!Page || !restored) {
    return (
      <div className="min-h-screen bg-[#060d1a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#00b4ff]/30 border-t-[#00b4ff] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#00b4ff]/60 text-sm font-light tracking-wide">TERAVOX AI</p>
        </div>
      </div>
    )
  }

  return <Page />
}

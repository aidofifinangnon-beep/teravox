'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTeravoxStore } from '@/store/teravox-store'
import { ChevronRight } from 'lucide-react'

const subtitles = [
  "Transformer la parole en intelligence exploitable.",
  "La plateforme IA pour expertises topographiques et judiciaires.",
  "Écouter. Transcrire. Générer.",
  "L'avenir de l'expertise terrain commence ici.",
]

/** Letter-by-letter animated text for the title */
function AnimatedTitle() {
  const letters = "TERAVOX AI".split('')
  return (
    <div className="flex items-center justify-center flex-wrap">
      {letters.map((letter, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 40, scale: 0.5, rotateX: -90 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          transition={{
            delay: 0.8 + i * 0.06,
            duration: 0.6,
            type: 'spring',
            stiffness: 120,
            damping: 12,
          }}
          className="inline-block"
          style={{ minWidth: letter === ' ' ? '0.3em' : undefined }}
        >
          <motion.span
            className="text-gradient-premium font-black font-heading tracking-wider"
            style={{
              fontSize: 'clamp(2.5rem, 10vw, 8rem)',
              lineHeight: 1.1,
              display: 'inline-block',
            }}
            animate={{
              filter: [
                'drop-shadow(0 0 8px rgba(0,180,255,0.0))',
                'drop-shadow(0 0 30px rgba(0,180,255,0.5))',
                'drop-shadow(0 0 8px rgba(0,180,255,0.0))',
              ],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
        </motion.span>
      ))}
    </div>
  )
}

/** Typing subtitle with blinking cursor */
function TypingSubtitle() {
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const full = subtitles[idx]

  useEffect(() => {
    const t = setTimeout(() => {
      if (!isDeleting) {
        if (text.length < full.length) {
          setText(full.slice(0, text.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), 3000)
        }
      } else {
        if (text.length > 0) {
          setText(text.slice(0, -1))
        } else {
          setIsDeleting(false)
          setIdx(p => (p + 1) % subtitles.length)
        }
      }
    }, isDeleting ? 18 : 50)
    return () => clearTimeout(t)
  }, [text, isDeleting, full])

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.2, duration: 0.8 }}
      className="h-8 sm:h-10 flex items-center justify-center px-4"
    >
      <p className="text-sm sm:text-base md:text-lg text-[#00b4ff]/70 font-light tracking-wide text-center">
        {text}
        <span className="animate-typing-cursor ml-0.5 text-[#00b4ff]">|</span>
      </p>
    </motion.div>
  )
}

/** Animated gradient line separator */
function AnimatedLine() {
  return (
    <motion.div
      className="relative h-[2px] w-24 sm:w-40 overflow-hidden rounded-full"
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 160, opacity: 1 }}
      transition={{ delay: 2, duration: 1, ease: 'easeOut' }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(90deg, transparent, #00b4ff, #8b5cf6, #00b4ff, transparent)',
          backgroundSize: '200% 100%',
          animation: 'gradient-shift 3s ease infinite',
        }}
      />
      {/* Shimmer sweep */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        animate={{ x: ['-100%', '200%'] }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

/** Particle system for subtle background movement */
function Particles() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 5,
    opacity: Math.random() * 0.15 + 0.03,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-[#00b4ff]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.random() * 20 - 10, 0],
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

/** Orbiting ring around the logo */
function OrbitRing({ radius, duration, dotSize, dotColor, reverse }: {
  radius: number; duration: number; dotSize: number; dotColor: string; reverse?: boolean
}) {
  return (
    <motion.div
      className="absolute rounded-full border border-[#00b4ff]/[0.06]"
      style={{ width: radius * 2, height: radius * 2, left: '50%', top: '50%', marginLeft: -radius, marginTop: -radius }}
      animate={{ rotate: reverse ? -360 : 360 }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    >
      <div
        className="absolute rounded-full"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: dotColor,
          top: -dotSize / 2,
          left: '50%',
          marginLeft: -dotSize / 2,
          boxShadow: `0 0 ${dotSize * 3}px ${dotColor}`,
        }}
      />
    </motion.div>
  )
}

export default function LandingPage() {
  const { setCurrentPage } = useTeravoxStore()
  const [showCTA, setShowCTA] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShowCTA(true), 3.5)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="relative min-h-screen bg-[#060d1a] overflow-hidden flex flex-col items-center justify-center">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0f2847] to-[#060d1a]" />

      {/* Aurora gradient overlay */}
      <div
        className="absolute inset-0 animate-aurora opacity-25"
        style={{
          background: 'linear-gradient(135deg, rgba(0,102,255,0.12), rgba(0,180,255,0.06), rgba(139,92,246,0.08), rgba(0,180,255,0.04), rgba(0,102,255,0.1))',
          backgroundSize: '400% 400%',
        }}
      />

      {/* Center radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] rounded-full bg-[#00b4ff]/[0.03] blur-[120px]" />
      <div className="absolute top-1/3 left-1/4 w-[200px] h-[200px] rounded-full bg-[#8b5cf6]/[0.02] blur-[100px]" />

      {/* Particles */}
      <Particles />

      {/* Grid overlay */}
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <defs>
          <pattern id="landingGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#00b4ff" strokeWidth="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#landingGrid)" />
      </svg>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-8 text-center">

        {/* Logo with orbit rings */}
        <motion.div
          className="relative mb-8 sm:mb-10"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.0, delay: 0.1, type: 'spring', stiffness: 80, damping: 12 }}
        >
          {/* Glow backdrop */}
          <div className="absolute -inset-12 rounded-full bg-[#00b4ff]/[0.04] blur-3xl" />

          {/* Orbit rings */}
          <OrbitRing radius={55} duration={12} dotSize={3} dotColor="rgba(0,180,255,0.5)" />
          <OrbitRing radius={75} duration={20} dotSize={2} dotColor="rgba(139,92,246,0.4)" reverse />
          <OrbitRing radius={95} duration={30} dotSize={1.5} dotColor="rgba(0,180,255,0.3)" />

          {/* Logo */}
          <motion.img
            src="/teravox-logo.png"
            alt="TERAVOX AI"
            className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 object-contain"
            animate={{
              filter: [
                'drop-shadow(0 0 15px rgba(0,180,255,0.1))',
                'drop-shadow(0 0 40px rgba(0,180,255,0.35))',
                'drop-shadow(0 0 15px rgba(0,180,255,0.1))',
              ],
            }}
            transition={{ duration: 5, repeat: Infinity }}
          />
        </motion.div>

        {/* Title with letter-by-letter animation */}
        <AnimatedTitle />

        {/* Sub-line below title */}
        <motion.p
          className="text-[9px] sm:text-[11px] text-[#00b4ff]/35 tracking-[0.25em] sm:tracking-[0.35em] uppercase mt-2 sm:mt-3 mb-5 sm:mb-7 font-heading"
          initial={{ opacity: 0, letterSpacing: '0.1em' }}
          animate={{ opacity: 1, letterSpacing: undefined }}
          transition={{ delay: 1.6, duration: 0.8 }}
        >
          Intelligence Artificielle pour Expertises
        </motion.p>

        {/* Animated gradient line */}
        <AnimatedLine />

        {/* Typing subtitle - spaced below the glowing line */}
        <div className="mt-20 sm:mt-24">
          <TypingSubtitle />
        </div>

        {/* CTA Button - appears after animation sequence */}
        <AnimatePresence>
          {showCTA && (
            <motion.button
              onClick={() => setCurrentPage('login')}
              className="group relative px-6 py-3 sm:px-10 sm:py-4 rounded-2xl font-semibold text-sm sm:text-base overflow-hidden mt-8 sm:mt-10 btn-teravox"
              initial={{ y: 20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: 1.03 }}
            >
              <span className="relative z-10 text-white flex items-center gap-2.5">
                Commencer
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1.5 transition-transform duration-300" />
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

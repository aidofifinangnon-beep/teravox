'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Info, ExternalLink, Code, Brain, Globe, Zap, Shield, Heart, Sparkles, Mic, Volume2 } from 'lucide-react'

const techStack = [
  { name: 'Next.js 16', color: 'text-white/80 bg-white/5 border-white/10' },
  { name: 'TypeScript', color: 'text-blue-400 bg-blue-400/5 border-blue-400/10' },
  { name: 'Tailwind CSS', color: 'text-cyan-400 bg-cyan-400/5 border-cyan-400/10' },
  { name: 'ASR IA', color: 'text-purple-400 bg-purple-400/5 border-purple-400/10' },
  { name: 'Framer Motion', color: 'text-pink-400 bg-pink-400/5 border-pink-400/10' },
  { name: 'Zustand', color: 'text-orange-400 bg-orange-400/5 border-orange-400/10' },
  { name: 'shadcn/ui', color: 'text-green-400 bg-green-400/5 border-green-400/10' },
  { name: 'FFmpeg', color: 'text-red-400 bg-red-400/5 border-red-400/10' },
]

const features = [
  { icon: <Zap className="w-5 h-5" />, title: 'Transcription IA avancée', desc: 'Reconnaissance vocale optimisée français', color: 'text-[#00b4ff]' },
  { icon: <Globe className="w-5 h-5" />, title: 'Français optimisé IA', desc: 'Correction automatique spécialisée', color: 'text-[#8b5cf6]' },
  { icon: <Code className="w-5 h-5" />, title: 'Documents professionnels', desc: 'Génération DOC, PDF, HTML', color: 'text-[#10b981]' },
  { icon: <Shield className="w-5 h-5" />, title: 'Sécurisé', desc: 'Données protégées localement', color: 'text-[#f59e0b]' },
]

export default function AboutTab() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-sm sm:text-base md:text-lg font-bold font-heading text-gradient-primary flex items-center gap-2 sm:gap-3">
          <Info className="w-5 h-5 sm:w-6 sm:h-6 text-[#00b4ff]" />
          À propos du concepteur
        </h1>
        <p className="text-[11px] sm:text-xs text-[#c0c0c0]/50 mt-1">
          Découvrez l&apos;esprit derrière TERAVOX AI
        </p>
      </div>

      {/* Creator card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="glass-card-premium rounded-2xl overflow-hidden">
          {/* Banner with aurora gradient */}
          <div className="h-24 sm:h-36 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#0066ff] via-[#00b4ff] to-[#8b5cf6] animate-aurora"
              style={{ backgroundSize: '400% 400%' }}
            />
            <div className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '30px 30px'
              }}
            />
            {/* Floating audio icons in banner */}
            <motion.div
              className="absolute top-4 right-4"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Brain className="w-12 h-12 text-white/20" />
            </motion.div>
            <motion.div
              className="absolute bottom-4 left-8"
              animate={{ y: [0, -8, 0], rotate: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Mic className="w-8 h-8 text-white/10" />
            </motion.div>
            <motion.div
              className="absolute top-6 left-1/3"
              animate={{ y: [0, -6, 0], rotate: [0, -8, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              <Volume2 className="w-6 h-6 text-white/10" />
            </motion.div>
          </div>

          <CardContent className="pt-0 -mt-14 pb-6 px-6">
            {/* Logo */}
            <motion.div
              className="w-18 h-18 sm:w-24 sm:h-24 rounded-2xl bg-[#0a1628] border-4 border-[#0a1628] overflow-hidden shadow-xl shadow-black/40 mb-4"
              whileHover={{ scale: 1.05, rotate: 2 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <img
                src="/teravox-logo.png"
                alt="TERAVOX AI"
                className="w-full h-full object-contain"
              />
            </motion.div>

            <h2 className="text-sm sm:text-base font-bold font-heading text-gradient-primary mb-1">TERAVOX AI</h2>
            <p className="text-[#00b4ff]/70 text-sm mb-4">
              Première plateforme IA africaine dédiée aux expertises topographiques judiciaires
            </p>

            <div className="space-y-4">
              <p className="text-sm text-[#c0c0c0]/60 leading-relaxed">
                TERAVOX AI est née de la conviction que l&apos;intelligence artificielle peut transformer radicalement les expertises terrain en Afrique. En automatisant la transcription, la traduction et la génération de documents professionnels, TERAVOX AI permet aux experts de se concentrer sur l&apos;essentiel : leur expertise.
              </p>

              {/* Feature grid */}
              <div className="grid grid-cols-2 gap-3">
                {features.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#0a1628]/40 border border-[#00b4ff]/8 hover:border-[#00b4ff]/20 transition-all group"
                  >
                    <div className={`${f.color} mt-0.5 group-hover:scale-110 transition-transform`}>{f.icon}</div>
                    <div>
                      <p className="text-xs font-medium text-white/80">{f.title}</p>
                      <p className="text-[10px] text-[#c0c0c0]/40">{f.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="divider-glow" />

              {/* Creator link */}
              <div>
                <p className="text-sm text-[#c0c0c0]/50 mb-3">
                  Pour en savoir plus sur le concepteur de TERAVOX AI :
                </p>
                <a
                  href="https://aidofifinangnon-beep.github.io/GFA/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="btn-teravox rounded-xl font-semibold shadow-lg shadow-[#00b4ff]/20">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Visiter la page du concepteur
                  </Button>
                </a>
              </div>

              <div className="divider-glow" />

              {/* Tech stack */}
              <div>
                <p className="text-xs text-[#c0c0c0]/40 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#8b5cf6]" />
                  Technologies utilisées
                </p>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, i) => (
                    <motion.span
                      key={tech.name}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + i * 0.05 }}
                      className={`text-[10px] px-2.5 py-1 rounded-xl border font-medium ${tech.color} hover:scale-105 transition-transform cursor-default`}
                    >
                      {tech.name}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Version card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass-card-premium rounded-2xl">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0066ff]/20 to-[#8b5cf6]/10 flex items-center justify-center border border-[#00b4ff]/10">
                  <Heart className="w-5 h-5 text-[#f43f5e]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">TERAVOX AI v2.1</p>
                  <p className="text-[10px] text-[#c0c0c0]/40">Conçu avec passion au Bénin</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] text-green-400/60">En ligne</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Footer */}
      <p className="text-center text-xs text-[#c0c0c0]/15">
        TERAVOX AI v2.1 — Tous droits réservés
      </p>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTeravoxStore } from '@/store/teravox-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ArrowLeft, User, Mail, Lock, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2, Sparkles, Mic, Volume2, Music } from 'lucide-react'

// Floating audio icons for login background
const loginIcons = [
  { Icon: Mic, size: 20, x: '10%', y: '20%', delay: 0, duration: 8 },
  { Icon: Volume2, size: 18, x: '85%', y: '15%', delay: 1, duration: 7 },
  { Icon: Music, size: 16, x: '75%', y: '75%', delay: 2, duration: 9 },
  { Icon: Mic, size: 14, x: '15%', y: '80%', delay: 0.5, duration: 7.5 },
  { Icon: Volume2, size: 16, x: '90%', y: '55%', delay: 3, duration: 6.5 },
]

export default function LoginPage() {
  const { setCurrentPage, setUser, registerUser, loginWithSecretCode, login } = useTeravoxStore()

  const [isSignUp, setIsSignUp] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  // Sign up fields
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [secretCode, setSecretCode] = useState('')

  // Login fields (just secret code)
  const [loginCode, setLoginCode] = useState('')

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!firstName.trim() || !lastName.trim()) { setMessage({ type: 'error', text: 'Veuillez renseigner votre prénom et nom.' }); return }
    if (!email.trim() || !email.includes('@')) { setMessage({ type: 'error', text: 'Veuillez entrer un email valide.' }); return }
    if (password.length < 6) { setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères.' }); return }
    if (secretCode.length < 4 || secretCode.length > 5) { setMessage({ type: 'error', text: 'Le code secret doit contenir 4 ou 5 chiffres.' }); return }
    if (!/^\d+$/.test(secretCode)) { setMessage({ type: 'error', text: 'Le code secret ne doit contenir que des chiffres.' }); return }

    setIsLoading(true)
    await new Promise(r => setTimeout(r, 800))

    const newUser = {
      id: crypto.randomUUID(),
      name: `${firstName} ${lastName}`,
      firstName, lastName, email, password, secretCode
    }
    registerUser(newUser)
    setUser(newUser)
    setMessage({ type: 'success', text: 'Compte créé avec succès ! Bienvenue sur TERAVOX AI.' })

    await new Promise(r => setTimeout(r, 600))
    setCurrentPage('workspace')
    setIsLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!loginCode || loginCode.length < 4) { setMessage({ type: 'error', text: 'Veuillez entrer votre code secret.' }); return }
    if (!/^\d+$/.test(loginCode)) { setMessage({ type: 'error', text: 'Le code secret ne contient que des chiffres.' }); return }

    setIsLoading(true)
    await new Promise(r => setTimeout(r, 600))

    const success = loginWithSecretCode(loginCode)
    if (success) {
      setMessage({ type: 'success', text: 'Connexion réussie !' })
      await new Promise(r => setTimeout(r, 400))
      setCurrentPage('workspace')
    } else {
      setMessage({ type: 'error', text: 'Code secret incorrect. Vérifiez votre code et réessayez.' })
    }
    setIsLoading(false)
  }

  const handleEmailLogin = async () => {
    if (!email || !password) { setMessage({ type: 'error', text: 'Veuillez entrer votre email et mot de passe.' }); return }
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 600))
    const success = login(email, password)
    if (success) {
      setMessage({ type: 'success', text: 'Connexion réussie !' })
      await new Promise(r => setTimeout(r, 400))
      setCurrentPage('workspace')
    } else {
      setMessage({ type: 'error', text: 'Email ou mot de passe incorrect.' })
    }
    setIsLoading(false)
  }

  const codeDigits = secretCode || loginCode
  const maxDigits = 5

  return (
    <div className="relative min-h-screen bg-[#060d1a] overflow-hidden flex items-center justify-center">
      {/* Background layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0f2847] to-[#060d1a]" />
      <div className="absolute inset-0 animate-aurora opacity-20"
        style={{
          background: 'linear-gradient(135deg, rgba(0,102,255,0.1), rgba(0,180,255,0.05), rgba(139,92,246,0.08), transparent)',
          backgroundSize: '400% 400%',
        }}
      />
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(0,180,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,255,0.3) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#00b4ff]/[0.03] blur-[100px]" />

      {/* Floating audio icons */}
      {loginIcons.map((icon, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          style={{ left: icon.x, top: icon.y }}
          animate={{
            y: [0, -12, 0],
            rotate: [0, 8, 0],
            opacity: [0.04, 0.08, 0.04],
          }}
          transition={{
            duration: icon.duration,
            delay: icon.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <icon.Icon size={icon.size} className="text-[#00b4ff]" />
        </motion.div>
      ))}

      {/* Back button */}
      <motion.button onClick={() => setCurrentPage('landing')} className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2 text-[#c0c0c0]/60 hover:text-[#00b4ff] transition-colors" whileHover={{ x: -5 }}>
        <ArrowLeft className="w-5 h-5" /><span className="text-sm hidden sm:inline">Retour</span>
      </motion.button>

      <motion.div className="relative z-10 w-full max-w-md mx-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <div className="glass-card-premium rounded-2xl p-4 sm:p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <motion.div className="relative mb-4" animate={{ filter: ['drop-shadow(0 0 15px rgba(0,180,255,0.3))', 'drop-shadow(0 0 30px rgba(0,180,255,0.5))', 'drop-shadow(0 0 15px rgba(0,180,255,0.3))'] }} transition={{ duration: 3, repeat: Infinity }}>
              <img src="/teravox-logo.png" alt="TERAVOX AI" className="w-10 h-10 sm:w-14 sm:h-16 object-contain" />
            </motion.div>
            <h2 className="text-sm sm:text-lg font-bold font-heading text-gradient-primary">
              {isSignUp ? 'Créer un compte' : 'Connexion'}
            </h2>
            <p className="text-[10px] sm:text-xs text-[#c0c0c0]/50 mt-1">
              {isSignUp ? 'Rejoignez TERAVOX AI' : 'Accédez à votre espace de travail'}
            </p>
          </div>

          {/* Message */}
          {message && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`flex items-center gap-2 p-3 rounded-xl mb-4 ${message.type === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-green-500/10 border border-green-500/20 text-green-400'}`}>
              {message.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <p className="text-sm">{message.text}</p>
            </motion.div>
          )}

          {isSignUp ? (
            /* ====== REGISTRATION FORM ====== */
            <form onSubmit={handleSignUp} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm">Prénom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                    <Input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Prénom" className="pl-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-11 rounded-xl" required />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm">Nom</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                    <Input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Nom" className="pl-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-11 rounded-xl" required />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre@email.com" className="pl-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-11 rounded-xl" required />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                  <Input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 caractères" className="pl-10 pr-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-11 rounded-xl" required minLength={6} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c0c0c0]/40 hover:text-[#00b4ff] transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5 text-[#00b4ff]" />
                  Code secret (4-5 chiffres)
                </Label>
                <div className="flex gap-2 justify-center py-2">
                  {Array.from({ length: maxDigits }).map((_, i) => (
                    <div key={i} className={`w-8 h-10 sm:w-10 sm:h-12 rounded-xl border-2 flex items-center justify-center text-xl sm:text-2xl font-bold transition-all duration-200 ${i < secretCode.length ? 'border-[#00b4ff]/60 bg-gradient-to-b from-[#00b4ff]/10 to-[#8b5cf6]/5 text-[#00b4ff]' : 'border-[#00b4ff]/15 bg-[#0a1628]/60 text-transparent'}`}>
                      {i < secretCode.length ? '●' : ''}
                    </div>
                  ))}
                </div>
                <Input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={5} value={secretCode} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 5); setSecretCode(v) }} placeholder="Code secret" className="text-center bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-11 rounded-xl text-base sm:text-lg tracking-[0.3em] sm:tracking-[0.5em]" required />
                <p className="text-[10px] text-[#c0c0c0]/30 text-center">Ce code vous servira à vous reconnecter rapidement</p>
              </div>

              <Button type="submit" disabled={isLoading} className="w-full h-12 btn-teravox rounded-xl font-semibold shadow-lg shadow-[#00b4ff]/20">
                {isLoading ? <motion.div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} /> : 'Créer le compte'}
              </Button>
            </form>
          ) : (
            /* ====== LOGIN FORM ====== */
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[#c0c0c0]/70 text-xs sm:text-sm flex items-center gap-2 justify-center">
                  <KeyRound className="w-3.5 h-3.5 text-[#00b4ff]" />
                  Code secret
                </Label>
                <div className="flex gap-2 justify-center py-3">
                  {Array.from({ length: maxDigits }).map((_, i) => (
                    <div key={i} className={`w-8 h-10 sm:w-10 sm:h-12 rounded-xl border-2 flex items-center justify-center text-xl sm:text-2xl font-bold transition-all duration-200 ${i < loginCode.length ? 'border-[#00b4ff]/60 bg-gradient-to-b from-[#00b4ff]/10 to-[#8b5cf6]/5 text-[#00b4ff]' : 'border-[#00b4ff]/15 bg-[#0a1628]/60 text-transparent'}`}>
                      {i < loginCode.length ? '●' : ''}
                    </div>
                  ))}
                </div>
                <Input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={5} value={loginCode} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 5); setLoginCode(v) }} placeholder="Code secret" autoFocus
                  className="text-center bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 sm:h-12 rounded-xl text-lg sm:text-xl tracking-[0.3em] sm:tracking-[0.5em]" required />
                <p className="text-[10px] text-[#c0c0c0]/30 text-center">Entrez le code secret choisi lors de votre inscription</p>
              </div>

              <Button type="submit" disabled={isLoading || loginCode.length < 4} className="w-full h-12 btn-teravox rounded-xl font-semibold shadow-lg shadow-[#00b4ff]/20">
                {isLoading ? <motion.div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} /> : <><Sparkles className="w-4 h-4 mr-2" />Se connecter</>}
              </Button>

              {/* Alternative: email + password login */}
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center"><div className="w-full divider-glow" /></div>
                <div className="relative flex justify-center"><span className="bg-[#0a1628] px-3 text-xs text-[#c0c0c0]/30">ou</span></div>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="pl-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 text-sm rounded-xl" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00b4ff]/40" />
                  <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" className="pl-10 bg-[#0a1628]/80 border-[#00b4ff]/20 text-white placeholder:text-[#c0c0c0]/30 focus:border-[#00b4ff]/50 h-10 text-sm rounded-xl" />
                </div>
                <Button type="button" onClick={handleEmailLogin} disabled={isLoading || (!email && !password)} variant="outline" className="w-full border-[#00b4ff]/20 text-[#c0c0c0]/60 hover:bg-[#00b4ff]/5 h-10 text-sm rounded-xl">
                  Connexion avec email
                </Button>
              </div>
            </form>
          )}

          <div className="mt-5 text-center">
            <button onClick={() => { setIsSignUp(!isSignUp); setMessage(null); setSecretCode(''); setLoginCode('') }} className="text-sm text-[#c0c0c0]/50 hover:text-[#00b4ff] transition-colors">
              {isSignUp ? 'Déjà un compte ? Se connecter' : 'Pas de compte ? Créer un compte'}
            </button>
          </div>
        </div>
        <p className="text-center mt-4 text-xs text-[#c0c0c0]/30">TERAVOX AI — Sécurisé par chiffrement de bout en bout</p>
      </motion.div>
    </div>
  )
}

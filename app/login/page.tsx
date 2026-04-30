'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FusionLogo } from '@/components/ui/FusionLogo'
import { Eye, EyeOff, ArrowRight, Lock, Mail } from 'lucide-react'
import { toast } from 'react-hot-toast'

const STATIC_EMAIL = 'admin@fusion-rh.fr'
const STATIC_PASSWORD = 'fusion2024'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Veuillez remplir tous les champs')
      return
    }
    setLoading(true)
    setTimeout(() => {
      if (email === STATIC_EMAIL && password === STATIC_PASSWORD) {
        toast.success('Connexion réussie')
        router.push('/dashboard')
      } else {
        toast.error('Email ou mot de passe incorrect')
        setLoading(false)
      }
    }, 500)
  }

  return (
    <div className="min-h-screen bg-[#040F1C] text-[#E2EDF8] flex flex-col overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-cyan-500/6 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(6,182,212,0.03) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center px-8 py-5 border-b border-white/5">
        <FusionLogo size={34} showText textSize="lg" />
      </nav>

      {/* Login card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-5">
              <FusionLogo size={64} />
            </div>
            <h1 className="font-syne font-bold text-2xl text-[#E2EDF8] mb-2">
              Bienvenue sur Fusion RH
            </h1>
            <p className="text-sm text-[#6B8FAF]">
              Connectez-vous pour accéder à votre espace RH
            </p>
          </div>

          {/* Card */}
          <div
            className="rounded-2xl border border-white/8 p-8"
            style={{ background: 'rgba(5, 34, 62, 0.6)', backdropFilter: 'blur(20px)' }}
          >
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-[#6B8FAF] mb-1.5">
                  Adresse email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B8FAF]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rh@entreprise.fr"
                    autoComplete="email"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/10 bg-white/4 text-sm text-[#E2EDF8] placeholder-[#6B8FAF]/50 focus:outline-none focus:border-cyan-500/50 focus:bg-white/6 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-[#6B8FAF] mb-1.5">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B8FAF]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-white/10 bg-white/4 text-sm text-[#E2EDF8] placeholder-[#6B8FAF]/50 focus:outline-none focus:border-cyan-500/50 focus:bg-white/6 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8FAF] hover:text-[#E2EDF8] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end">
                <button type="button" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                  Mot de passe oublié ?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-cyan-500/90 hover:bg-cyan-500 disabled:opacity-60 text-[#040F1C] font-semibold text-sm transition-all shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-[#040F1C]/30 border-t-[#040F1C] rounded-full animate-spin" />
                ) : (
                  <>
                    Se connecter
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-white/8" />
              <span className="text-xs text-[#6B8FAF]">ou</span>
              <div className="flex-1 h-px bg-white/8" />
            </div>

            {/* Demo access */}
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full h-10 flex items-center justify-center gap-2 rounded-xl border border-white/10 hover:border-white/20 text-[#E2EDF8] text-sm font-medium hover:bg-white/4 transition-all"
            >
              Accès démo (sans authentification)
            </button>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-[#6B8FAF]/60 mt-6">
            © 2026 Fusion AI · Plateforme RH intelligente
          </p>
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { ArrowRight, Brain, BarChart3, GitMerge, Shield, Zap, Users } from 'lucide-react'
import { FusionLogo } from '@/components/ui/FusionLogo'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#040F1C] text-[#E2EDF8] overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-violet-600/5 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(6,182,212,0.04) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <FusionLogo size={36} showText textSize="xl" />
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6B8FAF] hidden sm:block">Par Fusion AI</span>
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg border border-white/10 hover:border-white/20 text-[#E2EDF8] text-sm font-medium hover:bg-white/5 transition-all"
          >
            Connexion
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] text-sm font-semibold transition-all"
          >
            Démo <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/8 text-cyan-400 text-xs font-medium mb-8">
          <Zap className="w-3 h-3" />
          Propulsé par Fusion AI · Automatisation RH de nouvelle génération
        </div>

        <h1 className="font-syne font-extrabold text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
          La plateforme RH
          <br />
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            intelligente
          </span>
        </h1>

        <p className="text-lg text-[#6B8FAF] max-w-2xl mx-auto mb-10 leading-relaxed">
          Fusion RH orchestre vos processus RH avec l&apos;intelligence artificielle. Périodes d&apos;essai, départs, conflits - tout est automatisé, tracé et analysé.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-semibold transition-all shadow-glow hover:shadow-glow"
          >
            Accéder au Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/nouveau"
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 hover:border-white/20 text-[#E2EDF8] font-medium transition-all hover:bg-white/5"
          >
            Créer un dossier
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
          {[
            { num: '8', label: 'Workflows automatisés' },
            { num: '100%', label: 'Traçabilité' },
            { num: 'IA', label: 'Analyse de risque' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-syne font-bold text-2xl text-cyan-400">{s.num}</p>
              <p className="text-xs text-[#6B8FAF] mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: GitMerge,
              title: 'Orchestration RH',
              desc: 'Automatisez les workflows de périodes d\'essai, départs et conflits. Chaque étape est déclenchée, suivie et clôturée automatiquement.',
              color: 'text-cyan-400',
              bg: 'bg-cyan-500/10',
            },
            {
              icon: Brain,
              title: 'Intelligence IA',
              desc: 'Fusion AI analyse chaque dossier en temps réel, prédit les risques et génère des recommandations RH personnalisées.',
              color: 'text-violet-400',
              bg: 'bg-violet-500/10',
            },
            {
              icon: BarChart3,
              title: 'Tableaux de bord',
              desc: 'Visualisez vos KPIs RH en temps réel. Scores de risque, alertes urgentes, SLA de départs - tout en un coup d\'œil.',
              color: 'text-amber-400',
              bg: 'bg-amber-500/10',
            },
          ].map((f) => (
            <div key={f.title} className="card p-6 hover:-translate-y-1 hover:shadow-card-hover transition-all duration-300">
              <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon className={`w-5 h-5 ${f.color}`} />
              </div>
              <h3 className="font-syne font-semibold text-base mb-2 text-[#E2EDF8]">{f.title}</h3>
              <p className="text-sm text-[#6B8FAF] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Second row */}
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {[
            { icon: Shield, label: 'Conformité RH', sub: 'Traçabilité complète' },
            { icon: Zap, label: 'Webhooks Fusion AI', sub: 'Intégration native' },
            { icon: Users, label: 'Multi-rôles', sub: 'RH · Manager · DG · IT' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/2 hover:bg-white/4 transition-all">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <item.icon className="w-4.5 h-4.5 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#E2EDF8]">{item.label}</p>
                <p className="text-xs text-[#6B8FAF]">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA footer */}
      <section className="relative z-10 border-t border-white/5 py-12 text-center">
        <p className="text-xs text-[#6B8FAF]">
          © 2026 Fusion AI · Fusion RH - Première plateforme RH propulsée par Fusion AI
        </p>
      </section>
    </div>
  )
}

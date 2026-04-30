'use client'

import { AppShell } from '@/components/layout/AppShell'
import { KPICard } from '@/components/ui/KPICard'
import { Badge } from '@/components/ui/Badge'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { GraviteDots } from '@/components/ui/GraviteDots'
import { ProgressSteps } from '@/components/ui/ProgressSteps'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { ProcessusStatusPie } from '@/components/charts/ProcessusStatusPie'
import { MonthlyClosedLine } from '@/components/charts/MonthlyClosedLine'
import { RiskScoreChart } from '@/components/charts/RiskScoreChart'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useConflits } from '@/hooks/useConflits'
import { useRappels } from '@/hooks/useRappels'
import { useContrats } from '@/hooks/useContrats'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { useDeparts } from '@/hooks/useDeparts'
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates'
import { getDaysLeft, formatDate, getDaysLeftBg } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import { isToday, isSameMonth, parseISO } from 'date-fns'
import { useRouter } from 'next/navigation'
import {
  Users, ClipboardList, Siren, AlertTriangle, Bell, FolderCheck,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const TABS = ['Tous', 'RH', 'IT-Paie-MG', 'Manager', 'DG'] as const
type Tab = typeof TABS[number]

export default function DashboardPage() {
  useRealtimeUpdates()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('Tous')

  const { data: collabs = [], isLoading: lCollabs } = useCollaborateurs()
  const { data: essais = [], isLoading: lEssais } = usePeriodessai()
  const { data: conflits = [] } = useConflits()
  const { data: rappels = [] } = useRappels()
  const { data: contrats = [] } = useContrats()
  const { data: scores = [] } = useScoresRisque()
  const { data: departs = [] } = useDeparts()

  const now = new Date()

  const kpis = {
    actifs: collabs.filter((c) => c.statut !== 'clos').length,
    essaisProches: essais.filter((e) => getDaysLeft(e.date_fin) <= 30 && e.statut === 'en_cours').length,
    conflitsOuverts: conflits.filter((c) => c.statut === 'ouvert').length,
    escaladesDG: conflits.filter((c) => c.escalade_dg && c.statut !== 'resolu').length,
    rappelsAujourdhui: rappels.filter((r) => r.envoye && r.sent_at && isToday(parseISO(r.sent_at))).length,
    closCeMois: collabs.filter((c) => c.statut === 'clos' && isSameMonth(parseISO(c.updated_at), now)).length,
  }

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
  }

  const urgentEssais = essais.filter((e) => getDaysLeft(e.date_fin) <= 7 && e.statut === 'en_cours')
  const escaladeAlerts = conflits.filter((c) => c.escalade_dg && c.statut !== 'resolu')
  const contratAlerts = contrats.filter((c) => c.flag_alerte)
  const alertCount = urgentEssais.length + escaladeAlerts.length + contratAlerts.length

  return (
    <AppShell badges={badges} alertCount={alertCount}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-syne font-bold text-2xl text-[var(--text-primary)]">Dashboard</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">Vue d&apos;ensemble des processus RH</p>
          </div>
          {/* Department tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/4 border border-white/5">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  tab === t
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard num={kpis.actifs} label="Processus actifs" color="blue" icon={<Users className="w-4 h-4" />} loading={lCollabs} />
          <KPICard num={kpis.essaisProches} label="Essais ≤ 30j" color="amber" icon={<ClipboardList className="w-4 h-4" />} loading={lEssais} />
          <KPICard num={kpis.conflitsOuverts} label="Conflits ouverts" color="red" icon={<Siren className="w-4 h-4" />} />
          <KPICard num={kpis.escaladesDG} label="Escalades DG" color="purple" icon={<AlertTriangle className="w-4 h-4" />} />
          <KPICard num={kpis.rappelsAujourdhui} label="Rappels aujourd'hui" color="cyan" icon={<Bell className="w-4 h-4" />} />
          <KPICard num={kpis.closCeMois} label="Clôturés ce mois" color="green" icon={<FolderCheck className="w-4 h-4" />} />
        </div>

        {/* Main content + Alerts sidebar */}
        <div className="grid xl:grid-cols-4 gap-6">
          <div className="xl:col-span-3 space-y-6">
            {/* Charts */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="card p-4">
                <h3 className="font-syne font-semibold text-sm mb-3">Statuts processus</h3>
                <ProcessusStatusPie data={collabs} />
              </div>
              <div className="card p-4">
                <h3 className="font-syne font-semibold text-sm mb-3">Clôtures (6 mois)</h3>
                <MonthlyClosedLine data={collabs} />
              </div>
              <div className="card p-4">
                <h3 className="font-syne font-semibold text-sm mb-3">Scores de risque</h3>
                <RiskScoreChart data={scores} />
              </div>
            </div>

            {/* Recent activity */}
            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h3 className="font-syne font-semibold text-sm">Activité récente - Périodes d&apos;essai</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Dossier', 'Collaborateur', 'Manager', 'Fin essai', 'Jours restants', 'Score IA', 'Statut'].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {essais.slice(0, 5).map((e) => {
                      const days = getDaysLeft(e.date_fin)
                      const collab = collabs.find((c) => c.dossier_id === e.dossier_id)
                      return (
                        <tr
                          key={e.id}
                          onClick={() => router.push(`/essais/${e.dossier_id}`)}
                          className="border-b border-white/5 table-row-hover cursor-pointer"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-cyan-400">{e.dossier_id}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[var(--text-primary)] text-sm">{collab?.nom ?? '-'}</p>
                            <p className="text-xs text-[var(--text-muted)]">{collab?.email}</p>
                          </td>
                          <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{collab?.email_manager ?? '-'}</td>
                          <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{formatDate(e.date_fin)}</td>
                          <td className="px-4 py-3">
                            <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full border', getDaysLeftBg(days))}>
                              {days}j
                            </span>
                          </td>
                          <td className="px-4 py-3 w-32">
                            <ScoreBar score={e.score_risque} />
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={STATUS_VARIANTS[e.statut]}>{STATUS_LABELS[e.statut]}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent departs + conflits */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-syne font-semibold text-sm">Départs récents</h3>
                  <button onClick={() => router.push('/departs')} className="text-xs text-cyan-400 hover:underline">Voir tout</button>
                </div>
                <div className="p-4 space-y-3">
                  {departs.slice(0, 3).map((d) => {
                    const collab = collabs.find((c) => c.dossier_id === d.dossier_id)
                    return (
                      <div key={d.depart_id} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {collab?.nom?.[0] ?? 'D'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{collab?.nom ?? d.dossier_id}</p>
                          {d.sous_etapes && <ProgressSteps steps={d.sous_etapes} />}
                        </div>
                        <Badge variant={STATUS_VARIANTS[d.statut]}>{STATUS_LABELS[d.statut]}</Badge>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-syne font-semibold text-sm">Conflits récents</h3>
                  <button onClick={() => router.push('/conflits')} className="text-xs text-cyan-400 hover:underline">Voir tout</button>
                </div>
                <div className="p-4 space-y-3">
                  {conflits.slice(0, 3).map((c) => (
                    <div key={c.conflit_id} className="flex items-center gap-3">
                      <GraviteDots gravite={c.gravite} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{c.type_conflit}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate">{c.parties}</p>
                      </div>
                      <Badge variant={STATUS_VARIANTS[c.statut]}>{STATUS_LABELS[c.statut]}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Alerts sidebar */}
          <div className="space-y-4">
            <h3 className="font-syne font-semibold text-sm text-[var(--text-primary)]">Alertes actives</h3>

            {urgentEssais.length === 0 && escaladeAlerts.length === 0 && contratAlerts.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">Aucune alerte active.</p>
            )}

            {urgentEssais.map((e) => {
              const collab = collabs.find((c) => c.dossier_id === e.dossier_id)
              const days = getDaysLeft(e.date_fin)
              return (
                <AlertBanner
                  key={e.id}
                  type="danger"
                  title={`Essai urgent - ${collab?.nom ?? e.dossier_id}`}
                  description={`${days}j restants · Décision requise`}
                  action="Voir"
                  onAction={() => router.push(`/essais/${e.dossier_id}`)}
                />
              )
            })}

            {escaladeAlerts.map((c) => (
              <AlertBanner
                key={c.conflit_id}
                type="danger"
                title={`Escalade DG - ${c.type_conflit}`}
                description={c.parties}
                action="Voir"
                onAction={() => router.push(`/conflits/${c.conflit_id}`)}
              />
            ))}

            {contratAlerts.map((c) => (
              <AlertBanner
                key={c.id}
                type="warning"
                title={`Alerte contrat - ${c.dossier_id}`}
                description={c.urgence ? `Urgence : ${c.urgence}` : 'Action requise'}
                action="Voir"
                onAction={() => router.push('/contrats')}
              />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}

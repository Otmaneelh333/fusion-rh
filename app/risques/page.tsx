'use client'

import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { KPICard } from '@/components/ui/KPICard'
import { RiskScoreChart } from '@/components/charts/RiskScoreChart'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { useConflits } from '@/hooks/useConflits'
import { useContrats } from '@/hooks/useContrats'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useDeparts } from '@/hooks/useDeparts'
import { formatDate } from '@/lib/utils'
import type { ScoreRisque } from '@/types'
import { AlertTriangle, ShieldCheck, Shield } from 'lucide-react'

export default function RisquesPage() {
  const router = useRouter()
  const { data: scores = [], isLoading } = useScoresRisque()
  const { data: collabs = [] } = useCollaborateurs()
  const { data: conflits = [] } = useConflits()
  const { data: contrats = [] } = useContrats()
  const { data: essais = [] } = usePeriodessai()
  const { data: departs = [] } = useDeparts()

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const elevated = scores.filter((s) => s.score_risque >= 7)
  const medium = scores.filter((s) => s.score_risque >= 4 && s.score_risque < 7)
  const low = scores.filter((s) => s.score_risque < 4)

  const columns: Column<ScoreRisque>[] = [
    {
      key: 'dossier_id', header: 'Dossier',
      render: (s) => <span className="font-mono text-xs text-cyan-400">{s.dossier_id}</span>,
    },
    {
      key: 'nom', header: 'Collaborateur',
      render: (s) => {
        const c = collabs.find((x) => x.dossier_id === s.dossier_id)
        return (
          <div>
            <p className="font-medium text-sm">{c?.nom ?? '-'}</p>
            <p className="text-xs text-[var(--text-muted)]">{c?.email}</p>
          </div>
        )
      },
    },
    {
      key: 'score_risque', header: 'Score /10', sortable: true,
      render: (s) => (
        <div className="w-36">
          <ScoreBar score={s.score_risque} />
        </div>
      ),
    },
    {
      key: 'niveau_risque', header: 'Niveau', sortable: true,
      render: (s) => (
        <Badge variant={s.niveau_risque === 'Élevé' ? 'danger' : s.niveau_risque === 'Moyen' ? 'warning' : 'success'}>
          {s.niveau_risque}
        </Badge>
      ),
    },
    {
      key: 'recommandation_ia', header: 'Recommandation IA',
      render: (s) => (
        <p className="text-xs text-[var(--text-muted)] max-w-xs truncate">{s.recommandation_ia ?? '-'}</p>
      ),
    },
    {
      key: 'analyse_date', header: 'Analysé le', sortable: true,
      render: (s) => <span className="text-xs text-[var(--text-muted)]">{formatDate(s.analyse_date)}</span>,
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-6">
        <div>
          <h1 className="font-syne font-bold text-2xl">Analyse de risque</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Scores IA pour tous les dossiers actifs</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <KPICard num={elevated.length} label="Risque élevé (≥7)" color="red" icon={<AlertTriangle className="w-4 h-4" />} />
          <KPICard num={medium.length} label="Risque moyen (4-6)" color="amber" icon={<Shield className="w-4 h-4" />} />
          <KPICard num={low.length} label="Risque faible (<4)" color="green" icon={<ShieldCheck className="w-4 h-4" />} />
        </div>

        <div className="card p-5">
          <h2 className="font-syne font-semibold text-sm mb-4">Top dossiers par score de risque</h2>
          <RiskScoreChart data={scores} />
        </div>

        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h2 className="font-syne font-semibold text-sm">Détail par dossier</h2>
          </div>
          <DataTable
            columns={columns}
            data={scores}
            loading={isLoading}
            rowKey={(s) => s.id}
            onRowClick={(s) => {
              const collab = collabs.find((c) => c.dossier_id === s.dossier_id)
              if (collab?.type_parcours === 'periode_essai') {
                router.push(`/essais/${s.dossier_id}`)
              }
            }}
            emptyTitle="Aucune analyse disponible"
            emptyDescription="Les scores de risque sont calculés automatiquement par Fusion AI."
          />
        </div>
      </div>
    </AppShell>
  )
}

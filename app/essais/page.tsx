'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { Modal } from '@/components/ui/Modal'
import { ValidationForm } from '@/components/forms/ValidationForm'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { useConflits } from '@/hooks/useConflits'
import { useRappels } from '@/hooks/useRappels'
import { useContrats } from '@/hooks/useContrats'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { useDeparts } from '@/hooks/useDeparts'
import { getDaysLeft, getDaysLeftBg, formatDate, cn } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS, WEBHOOK_PATHS } from '@/lib/constants'
import { toast } from 'react-hot-toast'
import { fusionPost } from '@/lib/fusionai'
import type { PeriodeEssai } from '@/types'
import { Search, Filter, Bell } from 'lucide-react'

export default function EssaisPage() {
  const router = useRouter()
  const { data: essais = [], isLoading } = usePeriodessai()
  const { data: collabs = [] } = useCollaborateurs()
  const { data: conflits = [] } = useConflits()
  const { data: rappels = [] } = useRappels()
  const { data: contrats = [] } = useContrats()
  const { data: scores = [] } = useScoresRisque()
  const { data: departs = [] } = useDeparts()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [validatingId, setValidatingId] = useState<string | null>(null)

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const filtered = useMemo(() => {
    return essais.filter((e) => {
      const collab = collabs.find((c) => c.dossier_id === e.dossier_id)
      const matchSearch = !search ||
        collab?.nom.toLowerCase().includes(search.toLowerCase()) ||
        collab?.email.toLowerCase().includes(search.toLowerCase()) ||
        e.dossier_id.toLowerCase().includes(search.toLowerCase())
      const matchStatus = statusFilter === 'all' || e.statut === statusFilter
      return matchSearch && matchStatus
    })
  }, [essais, collabs, search, statusFilter])

  const handleRelance = async (e: PeriodeEssai) => {
    const collab = collabs.find((c) => c.dossier_id === e.dossier_id)
    try {
      await fusionPost(WEBHOOK_PATHS.RELANCE_MANUELLE, {
        dossier_id: e.dossier_id,
        manager_email: collab?.email_manager ?? '',
        message_extra: 'Relance manuelle depuis la plateforme Fusion RH',
        declencheur: 'manuel',
        acteur_rh: collab?.responsable_rh ?? 'RH',
        timestamp: new Date().toISOString(),
      })
      toast.success('Relance envoyée au manager')
    } catch {
      toast.error('Erreur lors de la relance')
    }
  }

  const columns: Column<PeriodeEssai>[] = [
    {
      key: 'dossier_id', header: 'Dossier', sortable: true,
      render: (e) => <span className="font-mono text-xs text-cyan-400">{e.dossier_id}</span>,
    },
    {
      key: 'nom', header: 'Collaborateur',
      render: (e) => {
        const c = collabs.find((x) => x.dossier_id === e.dossier_id)
        return (
          <div>
            <p className="font-medium text-sm">{c?.nom ?? '-'}</p>
            <p className="text-xs text-[var(--text-muted)]">{c?.email}</p>
          </div>
        )
      },
    },
    {
      key: 'manager', header: 'Manager',
      render: (e) => {
        const c = collabs.find((x) => x.dossier_id === e.dossier_id)
        return <span className="text-xs text-[var(--text-muted)]">{c?.email_manager ?? '-'}</span>
      },
    },
    {
      key: 'contrat_type', header: 'Contrat',
      render: (e) => {
        const c = collabs.find((x) => x.dossier_id === e.dossier_id)
        return <Badge variant="info">{c?.contrat_type ?? '-'}</Badge>
      },
    },
    {
      key: 'date_debut', header: 'Début', sortable: true,
      render: (e) => <span className="text-xs text-[var(--text-muted)]">{formatDate(e.date_debut)}</span>,
    },
    {
      key: 'date_fin', header: 'Fin essai', sortable: true,
      render: (e) => <span className="text-xs text-[var(--text-muted)]">{formatDate(e.date_fin)}</span>,
    },
    {
      key: 'jours', header: 'Jours restants', sortable: false,
      render: (e) => {
        const d = getDaysLeft(e.date_fin)
        return (
          <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full border', getDaysLeftBg(d))}>
            {d < 0 ? `Expiré` : `${d}j`}
          </span>
        )
      },
    },
    {
      key: 'score_risque', header: 'Score IA',
      render: (e) => (
        <div className="w-28">
          <ScoreBar score={e.score_risque} />
        </div>
      ),
    },
    {
      key: 'statut', header: 'Statut', sortable: true,
      render: (e) => <Badge variant={STATUS_VARIANTS[e.statut]}>{STATUS_LABELS[e.statut]}</Badge>,
    },
    {
      key: 'actions', header: 'Actions',
      render: (e) => {
        const days = getDaysLeft(e.date_fin)
        return (
          <div className="flex items-center gap-2">
            {e.statut === 'en_cours' && (
              <button
                onClick={(ev) => { ev.stopPropagation(); setValidatingId(e.dossier_id) }}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 hover:bg-cyan-500/25 text-xs font-medium transition-all"
              >
                Valider
              </button>
            )}
            {days <= 7 && e.statut === 'en_cours' && (
              <button
                onClick={(ev) => { ev.stopPropagation(); handleRelance(e) }}
                className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-all"
                title="Relancer manager"
              >
                <Bell className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-syne font-bold text-2xl">Périodes d&apos;essai</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} dossier(s)</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, email…"
              className="input-base w-full h-9 pl-9 pr-3 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-base h-9 px-3 text-sm pr-8"
            >
              <option value="all">Tous les statuts</option>
              <option value="en_cours">En cours</option>
              <option value="validee">Validée</option>
              <option value="rompue">Rompue</option>
              <option value="prolongee">Prolongée</option>
            </select>
          </div>
        </div>

        <div className="card overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            loading={isLoading}
            rowKey={(e) => e.id}
            onRowClick={(e) => router.push(`/essais/${e.dossier_id}`)}
            emptyTitle="Aucune période d'essai"
            emptyDescription="Créez un dossier collaborateur pour démarrer."
          />
        </div>
      </div>

      {/* Validation modal */}
      <Modal
        open={!!validatingId}
        onClose={() => setValidatingId(null)}
        title="Valider la période d'essai"
        subtitle={`Dossier ${validatingId} - Décision finale`}
      >
        {validatingId && (
          <ValidationForm
            dossierId={validatingId}
            etapeId={`essai-${validatingId}`}
            onSuccess={() => setValidatingId(null)}
          />
        )}
      </Modal>
    </AppShell>
  )
}

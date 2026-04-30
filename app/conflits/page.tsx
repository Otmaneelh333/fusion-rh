'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { GraviteDots } from '@/components/ui/GraviteDots'
import { Modal } from '@/components/ui/Modal'
import { ResolutionForm } from '@/components/forms/ResolutionForm'
import { useConflits } from '@/hooks/useConflits'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useDeparts } from '@/hooks/useDeparts'
import { useContrats } from '@/hooks/useContrats'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { formatDate, getDaysLeft, cn } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import type { Conflit } from '@/types'
import { Plus, Search, Filter } from 'lucide-react'

export default function ConflitsPage() {
  const router = useRouter()
  const { data: conflits = [], isLoading } = useConflits()
  const { data: collabs = [] } = useCollaborateurs()
  const { data: essais = [] } = usePeriodessai()
  const { data: departs = [] } = useDeparts()
  const { data: contrats = [] } = useContrats()
  const { data: scores = [] } = useScoresRisque()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [resolvingId, setResolvingId] = useState<string | null>(null)

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const resolvingConflit = conflits.find((c) => c.conflit_id === resolvingId)

  const filtered = useMemo(() => {
    return conflits.filter((c) => {
      const matchSearch = !search ||
        c.parties.toLowerCase().includes(search.toLowerCase()) ||
        c.conflit_id.toLowerCase().includes(search.toLowerCase()) ||
        (c.dossier_id ?? '').toLowerCase().includes(search.toLowerCase())
      const matchStatus = statusFilter === 'all' || c.statut === statusFilter
      const matchType = typeFilter === 'all' || c.type_conflit === typeFilter
      return matchSearch && matchStatus && matchType
    })
  }, [conflits, search, statusFilter, typeFilter])

  const columns: Column<Conflit>[] = [
    {
      key: 'conflit_id', header: 'ID', sortable: true,
      render: (c) => <span className="font-mono text-xs text-cyan-400">{c.conflit_id}</span>,
    },
    {
      key: 'parties', header: 'Parties',
      render: (c) => <span className="text-xs text-[var(--text-muted)] max-w-[160px] truncate block">{c.parties}</span>,
    },
    { key: 'type_conflit', header: 'Type', render: (c) => <Badge variant="info">{c.type_conflit}</Badge> },
    {
      key: 'gravite', header: 'Gravité', sortable: true,
      render: (c) => <GraviteDots gravite={c.gravite} />,
    },
    {
      key: 'escalade_dg', header: 'Escalade DG',
      render: (c) => c.escalade_dg ? <Badge variant="danger">DG</Badge> : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
    {
      key: 'date_ouverture', header: 'Ouvert le', sortable: true,
      render: (c) => <span className="text-xs text-[var(--text-muted)]">{formatDate(c.date_ouverture)}</span>,
    },
    {
      key: 'sla', header: 'SLA restant',
      render: (c) => {
        const days = getDaysLeft(c.date_ouverture)
        const sla = 14 + days
        return (
          <span className={cn('text-xs font-medium', sla < 3 ? 'text-red-400' : sla < 7 ? 'text-amber-400' : 'text-emerald-400')}>
            {sla > 0 ? `${sla}j` : 'Dépassé'}
          </span>
        )
      },
    },
    {
      key: 'statut', header: 'Statut', sortable: true,
      render: (c) => <Badge variant={STATUS_VARIANTS[c.statut]}>{STATUS_LABELS[c.statut]}</Badge>,
    },
    {
      key: 'actions', header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-2">
          {(c.statut === 'ouvert' || c.statut === 'en_cours') && (
            <button
              onClick={(e) => { e.stopPropagation(); setResolvingId(c.conflit_id) }}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 hover:bg-cyan-500/25 text-xs font-medium transition-all"
            >
              Résoudre
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-syne font-bold text-2xl">Conflits</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} conflit(s)</p>
          </div>
          <Link
            href="/conflit/nouveau"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] text-sm font-semibold transition-all"
          >
            <Plus className="w-4 h-4" />
            Déclarer conflit
          </Link>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…" className="input-base w-full h-9 pl-9 pr-3 text-sm" />
          </div>
          <Filter className="w-4 h-4 text-[var(--text-muted)]" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Tous statuts</option>
            <option value="ouvert">Ouvert</option>
            <option value="en_cours">En cours</option>
            <option value="resolu">Résolu</option>
            <option value="escalade">Escaladé</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Tous types</option>
            <option value="Interpersonnel">Interpersonnel</option>
            <option value="Performance">Performance</option>
            <option value="Harcèlement">Harcèlement</option>
            <option value="Disciplinaire">Disciplinaire</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            loading={isLoading}
            rowKey={(c) => c.conflit_id}
            onRowClick={(c) => router.push(`/conflits/${c.conflit_id}`)}
            emptyTitle="Aucun conflit"
            emptyDescription="Déclarez un conflit via le bouton en haut à droite."
          />
        </div>
      </div>

      <Modal open={!!resolvingId} onClose={() => setResolvingId(null)} title="Résoudre le conflit" subtitle={`Conflit ${resolvingId}`}>
        {resolvingId && resolvingConflit && (
          <ResolutionForm
            conflitId={resolvingId}
            dossierId={resolvingConflit.dossier_id}
            onSuccess={() => setResolvingId(null)}
          />
        )}
      </Modal>
    </AppShell>
  )
}

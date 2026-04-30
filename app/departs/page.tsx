'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { ProgressSteps } from '@/components/ui/ProgressSteps'
import { AckButton } from '@/components/forms/AckButton'
import { useDeparts } from '@/hooks/useDeparts'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { useConflits } from '@/hooks/useConflits'
import { useContrats } from '@/hooks/useContrats'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { formatDate } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import type { Depart } from '@/types'
import { Search, Filter } from 'lucide-react'

export default function DepartsPage() {
  const router = useRouter()
  const { data: departs = [], isLoading } = useDeparts()
  const { data: collabs = [] } = useCollaborateurs()
  const { data: conflits = [] } = useConflits()
  const { data: contrats = [] } = useContrats()
  const { data: scores = [] } = useScoresRisque()
  const { data: essais = [] } = usePeriodessai()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const filtered = useMemo(() => {
    return departs.filter((d) => {
      const collab = collabs.find((c) => c.dossier_id === d.dossier_id)
      const matchSearch = !search ||
        collab?.nom.toLowerCase().includes(search.toLowerCase()) ||
        d.depart_id.toLowerCase().includes(search.toLowerCase())
      const matchStatus = statusFilter === 'all' || d.statut === statusFilter
      return matchSearch && matchStatus
    })
  }, [departs, collabs, search, statusFilter])

  const columns: Column<Depart>[] = [
    {
      key: 'depart_id', header: 'ID Départ', sortable: true,
      render: (d) => <span className="font-mono text-xs text-cyan-400">{d.depart_id}</span>,
    },
    {
      key: 'nom', header: 'Collaborateur',
      render: (d) => {
        const c = collabs.find((x) => x.dossier_id === d.dossier_id)
        return (
          <div>
            <p className="font-medium text-sm">{c?.nom ?? d.dossier_id}</p>
            <p className="text-xs text-[var(--text-muted)]">{c?.email}</p>
          </div>
        )
      },
    },
    {
      key: 'motif', header: 'Motif',
      render: (d) => <span className="text-xs text-[var(--text-muted)]">{d.motif ?? '-'}</span>,
    },
    {
      key: 'date_init', header: 'Date init', sortable: true,
      render: (d) => <span className="text-xs text-[var(--text-muted)]">{formatDate(d.date_init)}</span>,
    },
    {
      key: 'date_cloture', header: 'Clôture',
      render: (d) => <span className="text-xs text-[var(--text-muted)]">{formatDate(d.date_cloture)}</span>,
    },
    {
      key: 'progress', header: 'Progression',
      render: (d) => d.sous_etapes ? <ProgressSteps steps={d.sous_etapes} /> : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
    {
      key: 'statut', header: 'Statut', sortable: true,
      render: (d) => <Badge variant={STATUS_VARIANTS[d.statut]}>{STATUS_LABELS[d.statut]}</Badge>,
    },
    {
      key: 'actions', header: 'Actions',
      render: (d) => {
        if (d.statut !== 'en_cours' || !d.sous_etapes) return null
        const KNOWN_TEAMS = ['it', 'paie', 'mg'] as const
        type KnownTeam = typeof KNOWN_TEAMS[number]
        const pending = d.sous_etapes.filter(
          (s) => s.statut === 'pending' && (KNOWN_TEAMS as readonly string[]).includes(s.equipe.toLowerCase())
        )
        if (!pending.length) return null
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {pending.map((step) => (
              <AckButton
                key={step.id}
                dossierId={d.dossier_id}
                team={step.equipe.toLowerCase() as KnownTeam}
              />
            ))}
          </div>
        )
      },
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-5">
        <div>
          <h1 className="font-syne font-bold text-2xl">Départs</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} dossier(s) de départ</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher…"
              className="input-base w-full h-9 pl-9 pr-3 text-sm"
            />
          </div>
          <Filter className="w-4 h-4 text-[var(--text-muted)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-base h-9 px-3 text-sm pr-8"
          >
            <option value="all">Tous les statuts</option>
            <option value="en_cours">En cours</option>
            <option value="clos">Clôturé</option>
            <option value="annule">Annulé</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            loading={isLoading}
            rowKey={(d) => d.depart_id}
            onRowClick={(d) => router.push(`/departs/${d.depart_id}`)}
            emptyTitle="Aucun départ enregistré"
            emptyDescription="Les départs sont créés automatiquement par Fusion AI."
          />
        </div>
      </div>
    </AppShell>
  )
}

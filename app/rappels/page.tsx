'use client'

import { useState, useMemo } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { useRappels } from '@/hooks/useRappels'
import { useConflits } from '@/hooks/useConflits'
import { useContrats } from '@/hooks/useContrats'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useDeparts } from '@/hooks/useDeparts'
import { formatDate } from '@/lib/utils'
import type { RappelPlanifie } from '@/types'
import { Search, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

const NIVEAU_CONFIG = {
  1: { label: 'Niveau 1', variant: 'info' as const, badge: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' },
  2: { label: 'Niveau 2', variant: 'warning' as const, badge: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
  3: { label: 'Niveau 3', variant: 'danger' as const, badge: 'bg-red-500/15 text-red-400 border-red-500/25' },
}

export default function RappelsPage() {
  const { data: rappels = [], isLoading } = useRappels()
  const { data: conflits = [] } = useConflits()
  const { data: contrats = [] } = useContrats()
  const { data: scores = [] } = useScoresRisque()
  const { data: essais = [] } = usePeriodessai()
  const { data: departs = [] } = useDeparts()

  const [search, setSearch] = useState('')
  const [envoye, setEnvoye] = useState('all')
  const [niveau, setNiveau] = useState('all')

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const filtered = useMemo(() => {
    return rappels.filter((r) => {
      const matchSearch = !search ||
        r.type_rappel.toLowerCase().includes(search.toLowerCase()) ||
        r.destinataire.toLowerCase().includes(search.toLowerCase()) ||
        (r.dossier_id ?? '').toLowerCase().includes(search.toLowerCase())
      const matchEnvoye = envoye === 'all' || (envoye === 'true' ? r.envoye : !r.envoye)
      const matchNiveau = niveau === 'all' || r.niveau === parseInt(niveau)
      return matchSearch && matchEnvoye && matchNiveau
    })
  }, [rappels, search, envoye, niveau])

  const columns: Column<RappelPlanifie>[] = [
    {
      key: 'rappel_id', header: 'ID',
      render: (r) => <span className="font-mono text-xs text-cyan-400">#{r.rappel_id}</span>,
    },
    {
      key: 'dossier_id', header: 'Dossier',
      render: (r) => <span className="text-xs text-[var(--text-muted)]">{r.dossier_id ?? '-'}</span>,
    },
    {
      key: 'type_rappel', header: 'Type rappel', sortable: true,
      render: (r) => <span className="text-sm font-medium">{r.type_rappel}</span>,
    },
    {
      key: 'date_rappel', header: 'Date rappel', sortable: true,
      render: (r) => <span className="text-xs text-[var(--text-muted)]">{formatDate(r.date_rappel, "dd/MM/yyyy HH:mm")}</span>,
    },
    {
      key: 'niveau', header: 'Niveau', sortable: true,
      render: (r) => (
        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium', NIVEAU_CONFIG[r.niveau].badge)}>
          <Bell className="w-3 h-3" />
          {NIVEAU_CONFIG[r.niveau].label}
        </span>
      ),
    },
    {
      key: 'destinataire', header: 'Destinataire',
      render: (r) => <span className="text-xs text-[var(--text-muted)]">{r.destinataire}</span>,
    },
    {
      key: 'envoye', header: 'Statut', sortable: true,
      render: (r) => (
        <Badge variant={r.envoye ? 'success' : 'gray'}>
          {r.envoye ? 'Envoyé' : 'Planifié'}
        </Badge>
      ),
    },
    {
      key: 'sent_at', header: 'Envoyé le',
      render: (r) => <span className="text-xs text-[var(--text-muted)]">{r.sent_at ? formatDate(r.sent_at, "dd/MM HH:mm") : '-'}</span>,
    },
    {
      key: 'source_workflow', header: 'Workflow',
      render: (r) => r.source_workflow ? <Badge variant="purple">{r.source_workflow}</Badge> : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-5">
        <div>
          <h1 className="font-syne font-bold text-2xl">Rappels planifiés</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} rappel(s)</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…" className="input-base w-full h-9 pl-9 pr-3 text-sm" />
          </div>
          <select value={envoye} onChange={(e) => setEnvoye(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Tous</option>
            <option value="true">Envoyés</option>
            <option value="false">Planifiés</option>
          </select>
          <select value={niveau} onChange={(e) => setNiveau(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Tous niveaux</option>
            <option value="1">Niveau 1</option>
            <option value="2">Niveau 2</option>
            <option value="3">Niveau 3</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            loading={isLoading}
            rowKey={(r) => r.rappel_id}
            emptyTitle="Aucun rappel"
            emptyDescription="Les rappels sont générés automatiquement par Fusion AI."
          />
        </div>
      </div>
    </AppShell>
  )
}

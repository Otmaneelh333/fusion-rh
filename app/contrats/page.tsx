'use client'

import { useState, useMemo } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { useContrats } from '@/hooks/useContrats'
import { useCollaborateurs } from '@/hooks/useCollaborateurs'
import { useConflits } from '@/hooks/useConflits'
import { useScoresRisque } from '@/hooks/useScoresRisque'
import { usePeriodessai } from '@/hooks/usePeriodessai'
import { useDeparts } from '@/hooks/useDeparts'
import { formatDate } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import type { Contrat } from '@/types'
import { Search, AlertTriangle, Filter } from 'lucide-react'

export default function ContratsPage() {
  const { data: contrats = [], isLoading } = useContrats()
  const { data: collabs = [] } = useCollaborateurs()
  const { data: conflits = [] } = useConflits()
  const { data: scores = [] } = useScoresRisque()
  const { data: essais = [] } = usePeriodessai()
  const { data: departs = [] } = useDeparts()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [alerteFilter, setAlerteFilter] = useState('all')

  const badges = {
    essais: essais.filter((e) => e.statut === 'en_cours').length,
    conflits: conflits.filter((c) => c.statut === 'ouvert').length,
    contrats: contrats.filter((c) => c.flag_alerte).length,
    risques: scores.filter((s) => s.score_risque >= 7).length,
    departs: departs.filter((d) => d.statut === 'en_cours').length,
  }

  const alertContrats = contrats.filter((c) => c.flag_alerte)

  const filtered = useMemo(() => {
    return contrats.filter((c) => {
      const collab = collabs.find((x) => x.dossier_id === c.dossier_id)
      const matchSearch = !search ||
        c.dossier_id.toLowerCase().includes(search.toLowerCase()) ||
        collab?.nom.toLowerCase().includes(search.toLowerCase() ?? '')
      const matchStatus = statusFilter === 'all' || c.statut === statusFilter
      const matchAlerte = alerteFilter === 'all' || (alerteFilter === 'true' ? c.flag_alerte : !c.flag_alerte)
      return matchSearch && matchStatus && matchAlerte
    })
  }, [contrats, collabs, search, statusFilter, alerteFilter])

  const columns: Column<Contrat>[] = [
    { key: 'id', header: 'ID', render: (c) => <span className="font-mono text-xs text-cyan-400">#{c.id}</span> },
    {
      key: 'dossier', header: 'Collaborateur',
      render: (c) => {
        const collab = collabs.find((x) => x.dossier_id === c.dossier_id)
        return (
          <div>
            <p className="text-sm font-medium">{collab?.nom ?? c.dossier_id}</p>
            <p className="text-xs text-[var(--text-muted)]">{c.dossier_id}</p>
          </div>
        )
      },
    },
    { key: 'type_contrat', header: 'Type', render: (c) => <Badge variant="info">{c.type_contrat}</Badge> },
    { key: 'date_debut', header: 'Début', sortable: true, render: (c) => <span className="text-xs text-[var(--text-muted)]">{formatDate(c.date_debut)}</span> },
    { key: 'date_fin', header: 'Fin', sortable: true, render: (c) => <span className="text-xs text-[var(--text-muted)]">{formatDate(c.date_fin)}</span> },
    { key: 'statut', header: 'Statut', sortable: true, render: (c) => <Badge variant={STATUS_VARIANTS[c.statut]}>{STATUS_LABELS[c.statut]}</Badge> },
    {
      key: 'flag_alerte', header: 'Alerte',
      render: (c) => c.flag_alerte
        ? <Badge variant="warning"><AlertTriangle className="w-3 h-3 mr-1" />Alerte</Badge>
        : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
    {
      key: 'urgence', header: 'Urgence',
      render: (c) => c.urgence
        ? <Badge variant={c.urgence === 'Élevé' ? 'danger' : c.urgence === 'Moyen' ? 'warning' : 'success'}>{c.urgence}</Badge>
        : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
    {
      key: 'recommandation_ia', header: 'Reco IA',
      render: (c) => c.recommandation_ia
        ? <Badge variant="purple">{c.recommandation_ia}</Badge>
        : <span className="text-xs text-[var(--text-muted)]">-</span>,
    },
  ]

  return (
    <AppShell badges={badges}>
      <div className="space-y-5">
        <div>
          <h1 className="font-syne font-bold text-2xl">Contrats</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} contrat(s)</p>
        </div>

        {alertContrats.length > 0 && (
          <AlertBanner
            type="warning"
            title={`${alertContrats.length} contrat(s) nécessitent une attention`}
            description="Des contrats proches de l'expiration ou avec des recommandations IA sont signalés."
          />
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…" className="input-base w-full h-9 pl-9 pr-3 text-sm" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Tous statuts</option>
            <option value="actif">Actif</option>
            <option value="expire">Expiré</option>
            <option value="renouvele">Renouvelé</option>
            <option value="resilie">Résilié</option>
          </select>
          <select value={alerteFilter} onChange={(e) => setAlerteFilter(e.target.value)} className="input-base h-9 px-3 text-sm pr-8">
            <option value="all">Toutes alertes</option>
            <option value="true">Avec alerte</option>
            <option value="false">Sans alerte</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            loading={isLoading}
            rowKey={(c) => c.id}
            emptyTitle="Aucun contrat"
            emptyDescription="Les contrats sont créés automatiquement depuis les dossiers."
          />
        </div>
      </div>
    </AppShell>
  )
}

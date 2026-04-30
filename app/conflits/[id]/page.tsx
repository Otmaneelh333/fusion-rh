'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'
import { GraviteDots } from '@/components/ui/GraviteDots'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { AuditTimeline, TimelineItem } from '@/components/ui/AuditTimeline'
import { Modal } from '@/components/ui/Modal'
import { ResolutionForm } from '@/components/forms/ResolutionForm'
import { useConflit } from '@/hooks/useConflits'
import { useCollaborateur } from '@/hooks/useCollaborateurs'
import { formatDate } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import { ArrowLeft, Brain, Users, AlertTriangle } from 'lucide-react'

export default function ConflitDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [resolveOpen, setResolveOpen] = useState(false)

  const { data: conflit, isLoading } = useConflit(id)
  const { data: collab } = useCollaborateur(conflit?.dossier_id ?? '')

  if (isLoading) {
    return <AppShell><div className="space-y-4 animate-pulse"><div className="skeleton h-8 w-48" /><div className="skeleton h-40 rounded-xl" /></div></AppShell>
  }

  if (!conflit) {
    return <AppShell><AlertBanner type="danger" title="Conflit introuvable" description={`ID: ${id}`} /></AppShell>
  }

  const timeline: TimelineItem[] = [
    { id: 'ouv', level: 'INFO', action: 'Conflit déclaré', meta: 'Système', timestamp: conflit.date_ouverture },
    ...(conflit.escalade_dg ? [{ id: 'esc', level: 'ERROR' as const, action: 'Escalade DG déclenchée', meta: 'Fusion AI', timestamp: conflit.date_ouverture }] : []),
    ...(conflit.date_cloture ? [{ id: 'clos', level: 'SUCCESS' as const, action: 'Conflit clôturé', meta: 'RH', timestamp: conflit.date_cloture }] : []),
  ]

  return (
    <AppShell>
      <div className="space-y-5 max-w-5xl">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-syne font-bold text-xl">{conflit.type_conflit}</h1>
              <Badge variant={STATUS_VARIANTS[conflit.statut]}>{STATUS_LABELS[conflit.statut]}</Badge>
              {conflit.escalade_dg && <Badge variant="danger">Escalade DG</Badge>}
            </div>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              {conflit.conflit_id} · Ouvert le {formatDate(conflit.date_ouverture)}
            </p>
          </div>
        </div>

        {conflit.escalade_dg && conflit.statut !== 'resolu' && (
          <AlertBanner
            type="danger"
            title="Escalade DG active - Intervention requise"
            description="Ce conflit a été escaladé à la Direction Générale. Une décision est attendue."
          />
        )}

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            {/* Main info */}
            <div className="card p-5">
              <h2 className="font-syne font-semibold text-sm mb-4">Informations</h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">ID Conflit</p>
                  <p className="font-mono text-sm text-cyan-400">{conflit.conflit_id}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Dossier lié</p>
                  <p className="text-sm font-medium">{conflit.dossier_id ?? '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Type</p>
                  <p className="text-sm font-medium">{conflit.type_conflit}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Gravité</p>
                  <GraviteDots gravite={conflit.gravite} />
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-[var(--text-muted)] mb-1">Parties impliquées</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Users className="w-4 h-4 text-[var(--text-muted)]" />
                    {conflit.parties.split(',').map((p) => (
                      <Badge key={p} variant="gray">{p.trim()}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* IA Strategy */}
            {conflit.strategie_ia && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-violet-400" />
                  <h2 className="font-syne font-semibold text-sm">Stratégie Fusion AI</h2>
                </div>
                <div className="p-3 rounded-xl bg-violet-500/5 border border-violet-500/10">
                  <p className="text-sm text-[var(--text-primary)]">{conflit.strategie_ia}</p>
                </div>
              </div>
            )}

            {/* Resolution */}
            {conflit.resolution && (
              <div className="card p-5">
                <h2 className="font-syne font-semibold text-sm mb-3">Résolution</h2>
                <p className="text-sm text-[var(--text-primary)]">{conflit.resolution}</p>
                {conflit.date_cloture && (
                  <p className="text-xs text-[var(--text-muted)] mt-2">Clôturé le {formatDate(conflit.date_cloture)}</p>
                )}
              </div>
            )}

            {/* Timeline */}
            <div className="card p-5">
              <h2 className="font-syne font-semibold text-sm mb-4">Historique</h2>
              <AuditTimeline items={timeline} />
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h2 className="font-syne font-semibold text-sm mb-2">Actions</h2>

              {(conflit.statut === 'ouvert' || conflit.statut === 'en_cours') && (
                <button
                  onClick={() => setResolveOpen(true)}
                  className="w-full h-10 rounded-xl bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-semibold text-sm transition-all"
                >
                  Résoudre le conflit
                </button>
              )}

              {conflit.statut === 'resolu' && (
                <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-center">
                  <p className="text-sm text-emerald-400 font-medium">Conflit résolu</p>
                </div>
              )}
            </div>

            {collab && (
              <div className="card p-5">
                <h3 className="font-syne font-semibold text-xs text-[var(--text-muted)] mb-3">COLLABORATEUR LIÉ</h3>
                <p className="font-medium text-sm">{collab.nom}</p>
                <p className="text-xs text-[var(--text-muted)]">{collab.email}</p>
                <p className="text-xs text-[var(--text-muted)]">{collab.contrat_type}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={resolveOpen} onClose={() => setResolveOpen(false)} title="Résoudre le conflit" subtitle={`Conflit ${id}`}>
        <ResolutionForm conflitId={id} dossierId={conflit.dossier_id} onSuccess={() => setResolveOpen(false)} />
      </Modal>
    </AppShell>
  )
}

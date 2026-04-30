'use client'

import { useParams, useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { AckButton } from '@/components/forms/AckButton'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { useDepart } from '@/hooks/useDeparts'
import { useCollaborateur } from '@/hooks/useCollaborateurs'
import { formatDate, formatRelative, cn } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS } from '@/lib/constants'
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'

export default function DepartDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const { data: depart, isLoading } = useDepart(id)
  const { data: collab } = useCollaborateur(depart?.dossier_id ?? '')

  if (isLoading) {
    return <AppShell><div className="space-y-4 animate-pulse"><div className="skeleton h-8 w-48" /><div className="skeleton h-40 rounded-xl" /></div></AppShell>
  }

  if (!depart) {
    return <AppShell><AlertBanner type="danger" title="Départ introuvable" description={`ID: ${id}`} /></AppShell>
  }

  const done = depart.sous_etapes?.filter((s) => s.statut === 'done').length ?? 0
  const total = depart.sous_etapes?.length ?? 0

  return (
    <AppShell>
      <div className="space-y-5 max-w-4xl">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-syne font-bold text-xl">Départ - {depart.depart_id}</h1>
              <Badge variant={STATUS_VARIANTS[depart.statut]}>{STATUS_LABELS[depart.statut]}</Badge>
            </div>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">{collab?.nom ?? depart.dossier_id} · Motif : {depart.motif ?? 'Non précisé'}</p>
          </div>
        </div>

        {/* Progress summary */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-syne font-semibold text-sm">Progression globale</h2>
            <span className="text-sm font-semibold text-cyan-400">{done}/{total} étapes</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-700"
              style={{ width: total > 0 ? `${(done / total) * 100}%` : '0%' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-[var(--text-muted)]">
            <div><span className="font-medium text-[var(--text-primary)]">Date init : </span>{formatDate(depart.date_init)}</div>
            <div><span className="font-medium text-[var(--text-primary)]">Clôture : </span>{formatDate(depart.date_cloture)}</div>
          </div>
        </div>

        {/* Sous-étapes */}
        <div className="grid sm:grid-cols-3 gap-4">
          {depart.sous_etapes?.map((step) => (
            <div
              key={step.id}
              className={cn(
                'card p-4 space-y-3',
                step.statut === 'done' ? 'border-l-2 border-l-emerald-500/60' :
                step.statut === 'late' ? 'border-l-2 border-l-red-500/60' :
                'border-l-2 border-l-cyan-500/30',
              )}
            >
              <div className="flex items-center justify-between">
                <Badge variant={step.equipe === 'IT' ? 'info' : step.equipe === 'Paie' ? 'purple' : 'warning'}>
                  {step.equipe}
                </Badge>
                <Badge variant={STATUS_VARIANTS[step.statut]}>{STATUS_LABELS[step.statut]}</Badge>
              </div>

              <p className="text-sm text-[var(--text-primary)] font-medium">{step.tache}</p>

              <div className="space-y-1 text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  Délai : {step.delai_h}h
                </div>
                {step.deadline && (
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                    Deadline : {formatDate(step.deadline, "dd/MM HH:mm")}
                  </div>
                )}
                {step.completed_at && (
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    Terminé : {formatRelative(step.completed_at)}
                  </div>
                )}
              </div>

              {step.statut === 'pending' && (
                <div className="pt-1">
                  <AckButton
                    dossierId={depart.dossier_id}
                    team={step.equipe.toLowerCase() as 'it' | 'paie' | 'mg'}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Webhook info */}
        <div className="card p-4">
          <p className="text-xs text-[var(--text-muted)] mb-2">Endpoints de confirmation</p>
          <div className="flex flex-wrap gap-2">
            <WebhookTag path="wf02-ack-it" />
            <WebhookTag path="wf02-ack-paie" />
            <WebhookTag path="wf02-ack-mg" />
          </div>
        </div>
      </div>
    </AppShell>
  )
}

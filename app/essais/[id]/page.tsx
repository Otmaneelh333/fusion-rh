'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { AuditTimeline, TimelineItem } from '@/components/ui/AuditTimeline'
import { Modal } from '@/components/ui/Modal'
import { ValidationForm } from '@/components/forms/ValidationForm'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { useCollaborateur } from '@/hooks/useCollaborateurs'
import { usePeriodeEssai } from '@/hooks/usePeriodessai'
import { useRappels } from '@/hooks/useRappels'
import { getDaysLeft, getDaysLeftBg, formatDate, cn } from '@/lib/utils'
import { STATUS_LABELS, STATUS_VARIANTS, WEBHOOK_PATHS } from '@/lib/constants'
import { toast } from 'react-hot-toast'
import { fusionPost } from '@/lib/fusionai'
import { ArrowLeft, Bell, AlertTriangle, CheckCircle2 } from 'lucide-react'

export default function EssaiDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [validOpen, setValidOpen] = useState(false)
  const [relanceLoading, setRelanceLoading] = useState(false)
  const [escaladeLoading, setEscaladeLoading] = useState(false)

  const { data: collab, isLoading: lCollab } = useCollaborateur(id)
  const { data: essai, isLoading: lEssai } = usePeriodeEssai(id)
  const { data: rappels = [] } = useRappels()

  const myRappels = rappels.filter((r) => r.dossier_id === id)
  const days = essai ? getDaysLeft(essai.date_fin) : 0

  const timeline: TimelineItem[] = [
    ...(essai ? [
      { id: 'debut', level: 'INFO' as const, action: 'Période d\'essai démarrée', meta: 'Système', timestamp: essai.date_debut },
      ...(essai.alerte_j30 ? [{ id: 'j30', level: 'WARN' as const, action: 'Alerte J-30 envoyée', meta: 'Fusion AI', timestamp: essai.alerte_j30 }] : []),
      ...(essai.alerte_j7 ? [{ id: 'j7', level: 'WARN' as const, action: 'Alerte J-7 envoyée', meta: 'Fusion AI', timestamp: essai.alerte_j7 }] : []),
      ...(essai.decision_date ? [{ id: 'decision', level: 'SUCCESS' as const, action: `Décision : ${essai.decision}`, meta: 'Manager', timestamp: essai.decision_date }] : []),
    ] : []),
    ...myRappels.map((r) => ({
      id: r.rappel_id,
      level: r.niveau === 3 ? 'ERROR' as const : r.niveau === 2 ? 'WARN' as const : 'INFO' as const,
      action: r.type_rappel,
      meta: r.destinataire,
      timestamp: r.date_rappel,
    })),
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  const handleRelance = async () => {
    setRelanceLoading(true)
    try {
      await fusionPost(WEBHOOK_PATHS.RELANCE_MANUELLE, {
        dossier_id: id,
        manager_email: collab?.email_manager ?? '',
        message_extra: 'Relance manuelle depuis la fiche collaborateur',
        declencheur: 'manuel',
        acteur_rh: collab?.responsable_rh ?? 'RH',
        timestamp: new Date().toISOString(),
      })
      toast.success('Relance envoyée au manager')
    } catch {
      toast.error('Erreur lors de la relance')
    } finally {
      setRelanceLoading(false)
    }
  }

  const handleEscalade = async () => {
    setEscaladeLoading(true)
    try {
      await fusionPost(WEBHOOK_PATHS.WF05_ESCALADE, {
        dossier_id: id,
        motif: 'Escalade manuelle depuis la plateforme',
        acteur_rh: collab?.responsable_rh ?? 'RH',
        timestamp: new Date().toISOString(),
      })
      toast.success('Escalade envoyée à la DRH')
    } catch {
      toast.error('Erreur lors de l\'escalade')
    } finally {
      setEscaladeLoading(false)
    }
  }

  if (lCollab || lEssai) {
    return (
      <AppShell>
        <div className="space-y-4 animate-pulse">
          <div className="skeleton h-8 w-48" />
          <div className="skeleton h-40 rounded-xl" />
        </div>
      </AppShell>
    )
  }

  if (!collab || !essai) {
    return (
      <AppShell>
        <AlertBanner type="danger" title="Dossier introuvable" description={`Aucun dossier trouvé pour l'ID : ${id}`} />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-5 max-w-5xl">
        {/* Back + header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-syne font-bold text-xl">{collab.nom}</h1>
              <Badge variant={STATUS_VARIANTS[essai.statut]}>{STATUS_LABELS[essai.statut]}</Badge>
              {collab.score_risque >= 7 && (
                <Badge variant="danger">Risque élevé</Badge>
              )}
            </div>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">{collab.email} · {collab.contrat_type}</p>
          </div>
        </div>

        {/* Urgent alert */}
        {days <= 7 && essai.statut === 'en_cours' && (
          <AlertBanner
            type="danger"
            title={`Décision urgente requise - ${days}j restants`}
            description="La période d'essai expire bientôt. Validez dès maintenant."
            action="Valider maintenant"
            onAction={() => setValidOpen(true)}
          />
        )}

        <div className="grid lg:grid-cols-3 gap-5">
          {/* Info grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <h2 className="font-syne font-semibold text-sm mb-4">Informations dossier</h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {[
                  { label: 'Dossier ID', value: collab.dossier_id, mono: true },
                  { label: 'Type parcours', value: collab.type_parcours },
                  { label: 'Contrat', value: collab.contrat_type },
                  { label: 'Date début', value: formatDate(collab.date_debut) },
                  { label: 'Fin essai', value: formatDate(essai.date_fin) },
                  { label: 'Responsable RH', value: collab.responsable_rh ?? '-' },
                  { label: 'Manager', value: collab.email_manager ?? '-' },
                  { label: 'Alerte J-30', value: formatDate(essai.alerte_j30) },
                  { label: 'Alerte J-7', value: formatDate(essai.alerte_j7) },
                  { label: 'Décision', value: essai.decision ? STATUS_LABELS[essai.decision] ?? essai.decision : '-' },
                ].map(({ label, value, mono }) => (
                  <div key={label}>
                    <p className="text-xs text-[var(--text-muted)]">{label}</p>
                    <p className={cn('text-sm font-medium mt-0.5', mono ? 'font-mono text-cyan-400' : 'text-[var(--text-primary)]')}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk section */}
            <div className="card p-5">
              <h2 className="font-syne font-semibold text-sm mb-4">Analyse de risque IA</h2>
              <div className="flex items-center gap-4 mb-3">
                <div className="flex-1">
                  <ScoreBar score={collab.score_risque} max={10} />
                </div>
                <Badge variant={collab.niveau_risque === 'Élevé' ? 'danger' : collab.niveau_risque === 'Moyen' ? 'warning' : 'success'}>
                  {collab.niveau_risque}
                </Badge>
              </div>
              {collab.recommandation_ia && (
                <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                  <p className="text-xs text-[var(--text-muted)] mb-1">Recommandation Fusion AI</p>
                  <p className="text-sm text-[var(--text-primary)]">{collab.recommandation_ia}</p>
                </div>
              )}
              {collab.last_analysis && (
                <p className="text-xs text-[var(--text-muted)] mt-2">Analysé le {formatDate(collab.last_analysis, "dd/MM/yyyy 'à' HH:mm")}</p>
              )}
            </div>

            {/* Timeline */}
            <div className="card p-5">
              <h2 className="font-syne font-semibold text-sm mb-4">Historique & notifications</h2>
              <AuditTimeline items={timeline} />
            </div>
          </div>

          {/* Actions sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h2 className="font-syne font-semibold text-sm mb-2">Actions</h2>

              {essai.statut === 'en_cours' && (
                <>
                  <button
                    onClick={() => setValidOpen(true)}
                    className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-semibold text-sm transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Valider l&apos;essai
                  </button>
                  <WebhookTag path="wf01-callback-validation" className="w-full justify-center" />

                  <button
                    onClick={handleRelance}
                    disabled={relanceLoading}
                    className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 text-sm font-medium transition-all disabled:opacity-50"
                  >
                    <Bell className="w-4 h-4" />
                    {relanceLoading ? 'Envoi…' : 'Relancer manager'}
                  </button>
                  <WebhookTag path="relance-manuelle" className="w-full justify-center" />

                  <button
                    onClick={handleEscalade}
                    disabled={escaladeLoading}
                    className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-all disabled:opacity-50"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    {escaladeLoading ? 'Envoi…' : 'Escalader DRH'}
                  </button>
                  <WebhookTag path="wf05-escalade" className="w-full justify-center" />
                </>
              )}

              {essai.statut !== 'en_cours' && (
                <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-center">
                  <p className="text-sm text-emerald-400 font-medium">Période terminée</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">Décision : {STATUS_LABELS[essai.decision ?? ''] ?? '-'}</p>
                </div>
              )}
            </div>

            {/* Days counter */}
            <div className="card p-5 text-center">
              <p className="text-[var(--text-muted)] text-xs mb-1">Jours restants</p>
              <p className={cn('text-4xl font-syne font-bold', getDaysLeftBg(days).split(' ')[1])}>
                {days < 0 ? '-' : days}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Fin : {formatDate(essai.date_fin)}</p>
            </div>
          </div>
        </div>
      </div>

      <Modal open={validOpen} onClose={() => setValidOpen(false)} title="Valider la période d'essai" subtitle={`Dossier ${id}`}>
        <ValidationForm dossierId={id} etapeId={`essai-${id}`} onSuccess={() => setValidOpen(false)} />
      </Modal>
    </AppShell>
  )
}

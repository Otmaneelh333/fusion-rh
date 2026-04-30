'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { AppShell } from '@/components/layout/AppShell'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { GraviteDots } from '@/components/ui/GraviteDots'
import { fusionPost } from '@/lib/fusionai'
import { WEBHOOK_PATHS, TYPE_CONFLIT_OPTIONS, GRAVITE_LABELS } from '@/lib/constants'
import { ArrowLeft, ChevronDown, Eye, EyeOff, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

const schema = z.object({
  dossier_id: z.string().optional(),
  parties: z.string().min(3, 'Parties requises (emails séparés par virgule)'),
  type_conflit: z.enum(['Interpersonnel', 'Performance', 'Harcèlement', 'Disciplinaire']),
  gravite: z.number().min(1).max(5),
})

type FormData = z.infer<typeof schema>

export default function NouveauConflitPage() {
  const router = useRouter()
  const [payloadOpen, setPayloadOpen] = useState(false)
  const [gravite, setGravite] = useState(1)

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type_conflit: 'Interpersonnel',
      gravite: 1,
    },
  })

  const values = watch()
  const escaladeActive = gravite >= 4

  const payload = {
    dossier_id: values.dossier_id || null,
    parties: values.parties || '',
    type_conflit: values.type_conflit,
    gravite,
    escalade_dg: gravite >= 4,
    statut: 'ouvert',
    date_ouverture: new Date().toISOString(),
  }

  const onSubmit = async (data: FormData) => {
    try {
      await fusionPost(WEBHOOK_PATHS.WF03_CONFLIT, {
        dossier_id: data.dossier_id || null,
        parties: data.parties,
        type_conflit: data.type_conflit,
        gravite,
        escalade_dg: gravite >= 4,
        statut: 'ouvert',
        date_ouverture: new Date().toISOString(),
      })
      toast.success('Conflit déclaré - Fusion AI notifié')
      setTimeout(() => router.push('/conflits'), 1500)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l\'envoi')
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-syne font-bold text-2xl">Déclarer un conflit</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">Formulaire Manager · POST → webhook-ppqy7fpthzzlrks5fpurgtta/hr/conflict/open → WF-03</p>
          </div>
        </div>

        <WebhookTag path="webhook-ppqy7fpthzzlrks5fpurgtta/hr/conflict/open" />

        {escaladeActive && (
          <AlertBanner
            type="danger"
            title="⚠ Escalade DG automatique activée"
            description="Une gravité ≥ 4 déclenche automatiquement une escalade à la Direction Générale."
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">
          {/* dossier_id */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              ID Dossier <span className="text-[var(--text-muted)] text-xs">(optionnel)</span>
            </label>
            <input {...register('dossier_id')} className="input-base w-full h-9 px-3 text-sm" placeholder="DOS-001" />
            <WebhookTag path="dossier_id" className="mt-1.5" />
          </div>

          {/* parties */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Parties impliquées <span className="text-red-400">*</span>
            </label>
            <input
              {...register('parties')}
              className="input-base w-full h-9 px-3 text-sm"
              placeholder="mail1@corp.ma, mail2@corp.ma"
            />
            <p className="mt-1 text-xs text-[var(--text-muted)]">Emails séparés par une virgule</p>
            {errors.parties && <p className="mt-0.5 text-xs text-red-400">{errors.parties.message}</p>}
            <WebhookTag path="parties" className="mt-1.5" />
          </div>

          {/* type_conflit */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Type de conflit <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <select {...register('type_conflit')} className="input-base w-full h-9 px-3 text-sm appearance-none pr-8">
                {TYPE_CONFLIT_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
            </div>
            <WebhookTag path="type_conflit" className="mt-1.5" />
          </div>

          {/* gravite */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-2">
              Gravité <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-5 gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setGravite(g); setValue('gravite', g) }}
                  className={cn(
                    'py-2.5 rounded-xl border text-xs font-semibold transition-all',
                    gravite === g
                      ? g >= 4 ? 'bg-red-500/20 border-red-500/50 text-red-400'
                        : g === 3 ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                        : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                      : 'border-white/10 text-[var(--text-muted)] hover:border-white/20',
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <GraviteDots gravite={gravite} />
              <span className="text-sm text-[var(--text-muted)]">
                {gravite} - {GRAVITE_LABELS[gravite]}
                {gravite >= 4 && (
                  <span className="ml-2 inline-flex items-center gap-1 text-red-400">
                    <AlertTriangle className="w-3 h-3" />
                    Escalade DG
                  </span>
                )}
              </span>
            </div>
            <WebhookTag path="gravite" className="mt-2" />
          </div>

          {/* Payload preview */}
          <div className="rounded-xl border border-white/8 overflow-hidden">
            <button
              type="button"
              onClick={() => setPayloadOpen(!payloadOpen)}
              className="w-full flex items-center justify-between px-4 py-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/3 transition-all"
            >
              <span className="flex items-center gap-2">
                {payloadOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                Aperçu du payload
              </span>
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', payloadOpen && 'rotate-180')} />
            </button>
            {payloadOpen && (
              <pre className="px-4 pb-4 text-xs font-mono text-cyan-400/80 overflow-x-auto bg-black/20">
                {JSON.stringify(payload, null, 2)}
              </pre>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              'w-full h-11 font-bold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2',
              escaladeActive
                ? 'bg-red-500/90 hover:bg-red-500 text-white'
                : 'bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C]',
            )}
          >
            {isSubmitting ? (
              <><svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" /><path fill="currentColor" d="M4 12a8 8 0 018-8v8z" className="opacity-75" /></svg>Envoi…</>
            ) : escaladeActive ? 'Déclarer avec escalade DG' : 'Déclarer le conflit'}
          </button>
        </form>
      </div>
    </AppShell>
  )
}

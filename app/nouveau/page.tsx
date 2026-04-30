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
import { fusionPost } from '@/lib/fusionai'
import { WEBHOOK_PATHS, CONTRAT_TYPES, TYPE_PARCOURS } from '@/lib/constants'
import { ArrowLeft, ChevronDown, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

const schema = z.object({
  nom: z.string().min(2, 'Nom requis'),
  email: z.string().email('Email invalide'),
  contrat_type: z.enum(['CDI', 'CDD', 'Stage', 'Freelance']),
  type_parcours: z.enum(['periode_essai', 'renouvellement']),
  date_debut: z.string().min(1, 'Date requise'),
  responsable_rh: z.string().min(2, 'Responsable RH requis'),
  email_manager: z.string().email('Email manager invalide'),
})

type FormData = z.infer<typeof schema>

export default function NouveauDossierPage() {
  const router = useRouter()
  const [payloadOpen, setPayloadOpen] = useState(false)

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      contrat_type: 'CDI',
      type_parcours: 'periode_essai',
      responsable_rh: 'Sara Idrissi',
    },
  })

  const values = watch()

  const payload = {
    nom: values.nom || '',
    email: values.email || '',
    contrat_type: values.contrat_type,
    type_parcours: values.type_parcours,
    date_debut: values.date_debut || '',
    responsable_rh: values.responsable_rh || '',
    email_manager: values.email_manager || '',
  }

  const onSubmit = async (data: FormData) => {
    try {
      await fusionPost(WEBHOOK_PATHS.RH_EVENT_ROUTER, data)
      toast.success('Dossier envoyé à Fusion AI !')
      setTimeout(() => router.push('/essais'), 1500)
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
            <h1 className="font-syne font-bold text-2xl">Créer un dossier collaborateur</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">Formulaire RH · POST → webhook-dn9cxjmfu32bzm63yxp32h5m/rh → WF-00</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <WebhookTag path="webhook-dn9cxjmfu32bzm63yxp32h5m/rh" />
          <span className="text-xs text-[var(--text-muted)]">→ WF-00 Onboarding → WF-01 Période essai</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">
          {/* nom */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Nom complet <span className="text-red-400">*</span>
            </label>
            <input {...register('nom')} className="input-base w-full h-9 px-3 text-sm" placeholder="Amina Benali" />
            {errors.nom && <p className="mt-1 text-xs text-red-400">{errors.nom.message}</p>}
            <WebhookTag path="nom" className="mt-1.5" />
          </div>

          {/* email */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Email collaborateur <span className="text-red-400">*</span>
            </label>
            <input {...register('email')} type="email" className="input-base w-full h-9 px-3 text-sm" placeholder="amina.benali@corp.ma" />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            <WebhookTag path="email" className="mt-1.5" />
          </div>

          {/* contrat_type + type_parcours */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Type de contrat <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select {...register('contrat_type')} className="input-base w-full h-9 px-3 text-sm appearance-none pr-8">
                  {CONTRAT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
              </div>
              <WebhookTag path="contrat_type" className="mt-1.5" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Type de parcours <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select {...register('type_parcours')} className="input-base w-full h-9 px-3 text-sm appearance-none pr-8">
                  {TYPE_PARCOURS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
              </div>
              <WebhookTag path="type_parcours" className="mt-1.5" />
            </div>
          </div>

          {/* date_debut */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Date de début <span className="text-red-400">*</span>
            </label>
            <input {...register('date_debut')} type="date" className="input-base w-full h-9 px-3 text-sm" />
            {errors.date_debut && <p className="mt-1 text-xs text-red-400">{errors.date_debut.message}</p>}
            <WebhookTag path="date_debut" className="mt-1.5" />
          </div>

          {/* responsable_rh */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Responsable RH <span className="text-red-400">*</span>
            </label>
            <input {...register('responsable_rh')} className="input-base w-full h-9 px-3 text-sm" placeholder="Sara Idrissi" />
            {errors.responsable_rh && <p className="mt-1 text-xs text-red-400">{errors.responsable_rh.message}</p>}
            <WebhookTag path="responsable_rh" className="mt-1.5" />
          </div>

          {/* email_manager */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Email manager <span className="text-red-400">*</span>
            </label>
            <input {...register('email_manager')} type="email" className="input-base w-full h-9 px-3 text-sm" placeholder="manager@corp.ma" />
            {errors.email_manager && <p className="mt-1 text-xs text-red-400">{errors.email_manager.message}</p>}
            <WebhookTag path="email_manager" className="mt-1.5" />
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
            className="w-full h-11 bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-bold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <><svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" /><path fill="currentColor" d="M4 12a8 8 0 018-8v8z" className="opacity-75" /></svg>Envoi vers Fusion AI…</>
            ) : 'Créer le dossier'}
          </button>
        </form>
      </div>
    </AppShell>
  )
}

'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import { fusionPost } from '@/lib/fusionai'
import { WEBHOOK_PATHS } from '@/lib/constants'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { cn } from '@/lib/utils'

const schema = z.object({
  decision: z.enum(['resolu', 'non_resolu']),
  resolution_details: z.string().min(10, 'Détails requis (min 10 caractères)'),
  acteur_email: z.string().email('Email invalide'),
})

type FormData = z.infer<typeof schema>

interface ResolutionFormProps {
  conflitId: string
  dossierId: string | null
  onSuccess?: () => void
}

export function ResolutionForm({ conflitId, dossierId, onSuccess }: ResolutionFormProps) {
  const qc = useQueryClient()
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { decision: 'resolu' },
  })
  const decision = watch('decision')

  const onSubmit = async (data: FormData) => {
    try {
      await fusionPost(WEBHOOK_PATHS.WF03_CALLBACK_RESOLUTION, {
        dossier_id: dossierId,
        decision: data.decision,
        resolution_details: data.resolution_details,
        acteur_email: data.acteur_email,
        timestamp: new Date().toISOString(),
      })
      toast.success('Résolution envoyée à Fusion AI')
      qc.invalidateQueries({ queryKey: ['conflits'] })
      onSuccess?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l\'envoi')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-2">
          Décision <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['resolu', 'non_resolu'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setValue('decision', d)}
              className={cn(
                'p-3 rounded-xl border text-xs font-medium transition-all',
                decision === d
                  ? d === 'resolu'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-red-500/15 border-red-500/40 text-red-400'
                  : 'border-white/10 text-[var(--text-muted)] hover:border-white/20',
              )}
            >
              {d === 'resolu' ? 'Résolu' : 'Non résolu'}
            </button>
          ))}
        </div>
        <WebhookTag path="wf03-callback-resolution" className="mt-1.5" />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
          Email acteur <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          {...register('acteur_email')}
          className="input-base w-full h-9 px-3 text-sm"
          placeholder="rh@corp.ma"
        />
        {errors.acteur_email && <p className="mt-1 text-xs text-red-400">{errors.acteur_email.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
          Détails de résolution <span className="text-red-400">*</span>
        </label>
        <textarea
          {...register('resolution_details')}
          rows={4}
          className="input-base w-full px-3 py-2 text-sm resize-none"
          placeholder="Décrivez les mesures prises et la résolution obtenue…"
        />
        {errors.resolution_details && <p className="mt-1 text-xs text-red-400">{errors.resolution_details.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-10 bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-semibold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <><svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" /><path fill="currentColor" d="M4 12a8 8 0 018-8v8z" className="opacity-75" /></svg>Envoi…</>
        ) : 'Soumettre la résolution'}
      </button>
    </form>
  )
}

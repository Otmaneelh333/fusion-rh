'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import { fusionPost } from '@/lib/fusionai'
import { WEBHOOK_PATHS } from '@/lib/constants'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { cn } from '@/lib/utils'
import { CheckCircle, XCircle, Clock } from 'lucide-react'

const schema = z.object({
  decision: z.enum(['titulariser', 'rompre', 'prolonger']),
  commentaire: z.string().min(5, 'Commentaire requis (min 5 caractères)'),
  manager_email: z.string().email('Email invalide'),
})

type FormData = z.infer<typeof schema>

interface ValidationFormProps {
  dossierId: string
  etapeId: string
  onSuccess?: () => void
}

const decisions = [
  { value: 'titulariser', label: 'Titulariser', icon: CheckCircle, color: 'emerald' },
  { value: 'rompre', label: 'Rompre', icon: XCircle, color: 'red' },
  { value: 'prolonger', label: 'Prolonger', icon: Clock, color: 'amber' },
] as const

export function ValidationForm({ dossierId, etapeId, onSuccess }: ValidationFormProps) {
  const qc = useQueryClient()
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })
  const selected = watch('decision')

  const onSubmit = async (data: FormData) => {
    try {
      await fusionPost(WEBHOOK_PATHS.WF01_CALLBACK_VALIDATION, {
        dossier_id: dossierId,
        etape_id: etapeId,
        decision: data.decision,
        commentaire: data.commentaire,
        manager_email: data.manager_email,
        timestamp: new Date().toISOString(),
      })
      toast.success('Décision envoyée à Fusion AI')
      qc.invalidateQueries({ queryKey: ['periodes_essai'] })
      qc.invalidateQueries({ queryKey: ['collaborateurs'] })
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
        <div className="grid grid-cols-3 gap-2">
          {decisions.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setValue('decision', d.value)}
              className={cn(
                'flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-xs font-medium',
                selected === d.value
                  ? d.color === 'emerald' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : d.color === 'red' ? 'bg-red-500/15 border-red-500/40 text-red-400'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'border-white/10 text-[var(--text-muted)] hover:border-white/20 hover:text-[var(--text-primary)]',
              )}
            >
              <d.icon className="w-5 h-5" />
              {d.label}
            </button>
          ))}
        </div>
        {errors.decision && <p className="mt-1 text-xs text-red-400">{errors.decision.message}</p>}
        <WebhookTag path="wf01-callback-validation" className="mt-1.5" />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
          Email manager <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          {...register('manager_email')}
          className="input-base w-full h-9 px-3 text-sm"
          placeholder="manager@corp.ma"
        />
        {errors.manager_email && <p className="mt-1 text-xs text-red-400">{errors.manager_email.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
          Commentaire <span className="text-red-400">*</span>
        </label>
        <textarea
          {...register('commentaire')}
          rows={3}
          className="input-base w-full px-3 py-2 text-sm resize-none"
          placeholder="Justification de la décision…"
        />
        {errors.commentaire && <p className="mt-1 text-xs text-red-400">{errors.commentaire.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-10 bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] font-semibold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <><svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" /><path fill="currentColor" d="M4 12a8 8 0 018-8v8z" className="opacity-75" /></svg>Envoi…</>
        ) : 'Envoyer la décision'}
      </button>
    </form>
  )
}

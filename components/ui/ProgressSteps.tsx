'use client'

import { cn } from '@/lib/utils'
import { Check, Clock } from 'lucide-react'
import type { SousEtapeDepart } from '@/types'

interface ProgressStepsProps {
  steps: SousEtapeDepart[]
  className?: string
}

const teamColors: Record<string, string> = {
  IT: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  Paie: 'bg-violet-500/15 text-violet-400 border-violet-500/25',
  MG: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
}

export function ProgressSteps({ steps, className }: ProgressStepsProps) {
  const done = steps.filter((s) => s.statut === 'done').length
  const total = steps.length

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-500"
            style={{ width: total > 0 ? `${(done / total) * 100}%` : '0%' }}
          />
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          {done}/{total}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {steps.map((step) => (
          <span
            key={step.id}
            className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium',
              step.statut === 'done'
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                : step.statut === 'late'
                ? 'bg-red-500/15 text-red-400 border-red-500/25'
                : teamColors[step.equipe] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/25',
            )}
          >
            {step.statut === 'done' ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
            {step.equipe}
          </span>
        ))}
      </div>
    </div>
  )
}

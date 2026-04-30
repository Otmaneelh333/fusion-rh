'use client'

import { cn } from '@/lib/utils'
import { GRAVITE_LABELS } from '@/lib/constants'

interface GraviteDotsProps {
  gravite: number
  className?: string
}

export function GraviteDots({ gravite, className }: GraviteDotsProps) {
  return (
    <div
      className={cn('flex items-center gap-1 group', className)}
      title={`Gravité ${gravite}/5 - ${GRAVITE_LABELS[gravite] ?? ''}`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={cn(
            'w-2.5 h-2.5 rounded-full border transition-all duration-150',
            gravite >= i
              ? 'bg-red-500 border-red-500/60'
              : 'bg-transparent border-white/20',
          )}
        />
      ))}
      <span className="ml-1 text-xs text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
        {GRAVITE_LABELS[gravite]}
      </span>
    </div>
  )
}

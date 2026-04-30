'use client'

import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

type Color = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'cyan'

interface KPICardProps {
  num: number | string
  label: string
  delta?: string
  deltaUp?: boolean
  color?: Color
  icon?: React.ReactNode
  className?: string
  loading?: boolean
}

const accentColors: Record<Color, string> = {
  blue: 'from-blue-600 to-cyan-500',
  green: 'from-emerald-600 to-green-400',
  amber: 'from-amber-600 to-yellow-400',
  red: 'from-red-600 to-rose-400',
  purple: 'from-violet-600 to-purple-400',
  cyan: 'from-cyan-600 to-sky-400',
}

const numColors: Record<Color, string> = {
  blue: 'text-cyan-400',
  green: 'text-emerald-400',
  amber: 'text-amber-400',
  red: 'text-red-400',
  purple: 'text-violet-400',
  cyan: 'text-cyan-400',
}

export function KPICard({
  num,
  label,
  delta,
  deltaUp,
  color = 'blue',
  icon,
  className,
  loading = false,
}: KPICardProps) {
  return (
    <div
      className={cn(
        'card p-5 transition-all duration-200 cursor-default',
        'hover:-translate-y-0.5 hover:shadow-card-hover',
        className,
      )}
    >
      <div className={cn('absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r', accentColors[color])} />

      {loading ? (
        <div className="space-y-3">
          <div className="skeleton h-8 w-16" />
          <div className="skeleton h-4 w-24" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-1">
            <span className={cn('text-3xl font-bold font-syne', numColors[color])}>{num}</span>
            {icon && <span className="opacity-40">{icon}</span>}
          </div>
          <p className="text-sm text-[var(--text-muted)] font-dm leading-tight">{label}</p>
          {delta !== undefined && (
            <div className="mt-2 flex items-center gap-1">
              {deltaUp === true && <TrendingUp className="w-3 h-3 text-emerald-400" />}
              {deltaUp === false && <TrendingDown className="w-3 h-3 text-red-400" />}
              {deltaUp === undefined && <Minus className="w-3 h-3 text-slate-400" />}
              <span
                className={cn(
                  'text-xs font-medium',
                  deltaUp === true ? 'text-emerald-400' : deltaUp === false ? 'text-red-400' : 'text-slate-400',
                )}
              >
                {delta}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}

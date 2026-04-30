'use client'

import { cn, getScoreBarColor } from '@/lib/utils'

interface ScoreBarProps {
  score: number
  max?: number
  showLabel?: boolean
  className?: string
}

export function ScoreBar({ score, max = 10, showLabel = true, className }: ScoreBarProps) {
  const pct = Math.min(100, Math.max(0, (score / max) * 100))
  const color = getScoreBarColor(score)

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium w-8 text-right" style={{ color }}>
          {score}/{max}
        </span>
      )}
    </div>
  )
}

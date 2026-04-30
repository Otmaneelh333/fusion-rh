'use client'

import { cn, formatDate } from '@/lib/utils'

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS'

export interface TimelineItem {
  id: string | number
  level?: LogLevel
  action: string
  meta?: string
  detail?: string
  timestamp: string
}

interface AuditTimelineProps {
  items: TimelineItem[]
  className?: string
}

const levelDot: Record<LogLevel, string> = {
  INFO: 'bg-cyan-400',
  WARN: 'bg-amber-400',
  ERROR: 'bg-red-400',
  SUCCESS: 'bg-emerald-400',
}

export function AuditTimeline({ items, className }: AuditTimelineProps) {
  if (items.length === 0) return (
    <p className="text-xs text-[var(--text-muted)] py-4 text-center">Aucun historique disponible.</p>
  )

  return (
    <div className={cn('space-y-0', className)}>
      {items.map((item, idx) => {
        const level = item.level ?? 'INFO'
        return (
          <div key={item.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn('w-2.5 h-2.5 rounded-full mt-1 shrink-0', levelDot[level])} />
              {idx < items.length - 1 && <div className="w-px flex-1 bg-white/8 my-0.5" />}
            </div>
            <div className="pb-4 min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.action}</p>
              {item.meta && <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.meta} · {formatDate(item.timestamp, "dd/MM/yyyy HH:mm")}</p>}
              {item.detail && (
                <div className="mt-1.5 pl-3 border-l-2 border-white/8">
                  <p className="text-xs text-[var(--text-muted)]">{item.detail}</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

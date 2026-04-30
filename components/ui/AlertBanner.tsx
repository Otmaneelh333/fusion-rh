'use client'

import { cn } from '@/lib/utils'
import { AlertTriangle, Info, XCircle, X, type LucideIcon } from 'lucide-react'
import { useState } from 'react'

type AlertType = 'danger' | 'warning' | 'info'

interface AlertBannerProps {
  type: AlertType
  title: string
  description?: string
  action?: string
  onAction?: () => void
  dismissible?: boolean
  className?: string
}

const config: Record<AlertType, { icon: LucideIcon, border: string, bg: string, title: string }> = {
  danger: {
    icon: XCircle,
    border: 'border-l-red-500',
    bg: 'bg-red-500/8',
    title: 'text-red-400',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/8',
    title: 'text-amber-400',
  },
  info: {
    icon: Info,
    border: 'border-l-cyan-500',
    bg: 'bg-cyan-500/8',
    title: 'text-cyan-400',
  },
}

export function AlertBanner({ type, title, description, action, onAction, dismissible = false, className }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  const { icon: Icon, border, bg, title: titleColor } = config[type]

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border border-white/5 border-l-2',
        bg, border, className,
      )}
    >
      <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', titleColor)} />
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-medium', titleColor)}>{title}</p>
        {description && <p className="text-xs text-[var(--text-muted)] mt-0.5">{description}</p>}
        {action && onAction && (
          <button
            onClick={onAction}
            className={cn('text-xs font-medium mt-1.5 underline underline-offset-2', titleColor)}
          >
            {action}
          </button>
        )}
      </div>
      {dismissible && (
        <button onClick={() => setDismissed(true)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}

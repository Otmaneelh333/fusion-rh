'use client'

import { cn } from '@/lib/utils'
import { Webhook } from 'lucide-react'

interface WebhookTagProps {
  method?: string
  path: string
  className?: string
}

export function WebhookTag({ method = 'POST', path, className }: WebhookTagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs',
        'bg-cyan-500/7 border border-cyan-500/12 text-cyan-500/70',
        className,
      )}
    >
      <Webhook className="w-3 h-3" />
      {method} → /{path}
    </span>
  )
}

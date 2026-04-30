'use client'

import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'
import { cn } from '@/lib/utils'

interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: string
  confirmLabel?: string
  loading?: boolean
  variant?: 'danger' | 'warning'
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmer',
  loading = false,
  variant = 'danger',
}: ConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title=""
      footer={
        <>
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-lg border border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'px-4 py-2 text-sm rounded-lg font-medium transition-all disabled:opacity-50',
              variant === 'danger'
                ? 'bg-red-500/90 hover:bg-red-500 text-white'
                : 'bg-amber-500/90 hover:bg-amber-500 text-white',
            )}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8v8z" className="opacity-75" />
                </svg>
                En cours…
              </span>
            ) : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center py-2">
        <div className={cn(
          'w-12 h-12 rounded-full flex items-center justify-center mb-4',
          variant === 'danger' ? 'bg-red-500/15' : 'bg-amber-500/15',
        )}>
          <AlertTriangle className={cn('w-6 h-6', variant === 'danger' ? 'text-red-400' : 'text-amber-400')} />
        </div>
        <h3 className="font-syne font-semibold text-base text-[var(--text-primary)] mb-2">{title}</h3>
        <p className="text-sm text-[var(--text-muted)]">
          {description ?? 'Cette action est irréversible. Êtes-vous sûr de vouloir continuer ?'}
        </p>
      </div>
    </Modal>
  )
}

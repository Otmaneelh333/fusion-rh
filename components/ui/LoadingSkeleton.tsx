'use client'

import { cn } from '@/lib/utils'

interface LoadingSkeletonProps {
  rows?: number
  cols?: number
  className?: string
}

export function LoadingSkeleton({ rows = 5, cols = 5, className }: LoadingSkeletonProps) {
  return (
    <div className={cn('w-full', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-white/5">
          {Array.from({ length: cols }).map((_, j) => (
            <div
              key={j}
              className={cn('skeleton h-4 rounded', j === 0 ? 'w-32' : j === cols - 1 ? 'w-16' : 'flex-1')}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('card p-5 space-y-3', className)}>
      <div className="skeleton h-8 w-16" />
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-3 w-20" />
    </div>
  )
}

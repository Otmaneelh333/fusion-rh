'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: React.ReactNode
  badges?: Record<string, number>
  alertCount?: number
}

export function AppShell({ children, badges = {}, alertCount = 0 }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar badges={badges} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative animate-slide-in">
            <Sidebar badges={badges} />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-56 flex flex-col min-h-screen">
        <Topbar onMenuToggle={() => setMobileOpen(true)} alertCount={alertCount} />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

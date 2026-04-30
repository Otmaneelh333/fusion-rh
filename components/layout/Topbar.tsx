'use client'

import { useState } from 'react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Sun, Moon, Bell, Plus, Search, Menu } from 'lucide-react'
import { FusionLogo } from '@/components/ui/FusionLogo'

interface TopbarProps {
  onMenuToggle?: () => void
  alertCount?: number
}

export function Topbar({ onMenuToggle, alertCount = 0 }: TopbarProps) {
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [search, setSearch] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      router.push(`/dashboard?q=${encodeURIComponent(search)}`)
    }
  }

  return (
    <header className="h-14 flex items-center gap-4 px-4 border-b border-white/5 bg-[var(--topbar-bg)] sticky top-0 z-30">
      {/* Mobile menu button */}
      <button
        className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all"
        onClick={onMenuToggle}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Logo (mobile) */}
      <div className="lg:hidden">
        <FusionLogo size={26} showText textSize="sm" />
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:flex">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Rechercher un collaborateur…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base w-full h-9 pl-9 pr-4 text-sm"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all"
          title="Changer le thème"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all">
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
          )}
        </button>

        {/* New dossier */}
        <Link
          href="/nouveau"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C] text-xs font-semibold transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Nouveau dossier
        </Link>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer">
          RH
        </div>
      </div>
    </header>
  )
}

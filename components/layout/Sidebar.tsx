'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Users, AlertTriangle, LogOut, ChevronRight,
  Bell, FileText, BarChart3, Settings, ClipboardList,
  UserMinus, Siren,
} from 'lucide-react'
import { FusionLogo } from '@/components/ui/FusionLogo'

interface NavItem {
  href: string
  icon: React.FC<{ className?: string }>
  label: string
  badge?: number
  badgeColor?: 'red' | 'amber' | 'cyan'
}

interface NavSection {
  label: string
  items: NavItem[]
}

const sections: NavSection[] = [
  {
    label: 'Principal',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    label: 'Processus RH',
    items: [
      { href: '/essais', icon: ClipboardList, label: "Périodes d'essai", badgeColor: 'amber' },
      { href: '/departs', icon: UserMinus, label: 'Départs', badgeColor: 'cyan' },
      { href: '/conflits', icon: Siren, label: 'Conflits', badgeColor: 'red' },
    ],
  },
  {
    label: 'Planification',
    items: [
      { href: '/rappels', icon: Bell, label: 'Rappels planifiés' },
      { href: '/contrats', icon: FileText, label: 'Contrats', badgeColor: 'amber' },
    ],
  },
  {
    label: 'Intelligence IA',
    items: [
      { href: '/risques', icon: BarChart3, label: 'Analyse de risque', badgeColor: 'red' },
    ],
  },
  {
    label: 'Système',
    items: [
      { href: '/admin', icon: Settings, label: 'Paramètres admin' },
    ],
  },
]

interface SidebarProps {
  badges?: Record<string, number>
  collapsed?: boolean
}

export function Sidebar({ badges = {}, collapsed = false }: SidebarProps) {
  const pathname = usePathname()

  const badgeMap: Record<string, number> = {
    '/essais': badges.essais ?? 0,
    '/departs': badges.departs ?? 0,
    '/conflits': badges.conflits ?? 0,
    '/contrats': badges.contrats ?? 0,
    '/risques': badges.risques ?? 0,
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen flex flex-col z-40 transition-all duration-300',
        'bg-[#05223E] border-r border-white/5',
        collapsed ? 'w-16' : 'w-56',
      )}
    >
      {/* Logo */}
      <div className="flex items-center px-4 py-5 border-b border-white/5">
        <FusionLogo size={collapsed ? 28 : 30} showText={!collapsed} textSize="base" />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-medium tracking-widest uppercase text-[#6B8FAF]/60">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                const count = badgeMap[item.href] ?? 0
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-150 group',
                        active
                          ? 'bg-cyan-500/12 text-cyan-400 border-l-2 border-cyan-400 pl-[10px]'
                          : 'text-[#6B8FAF] hover:text-[#E2EDF8] hover:bg-white/5 border-l-2 border-transparent',
                      )}
                    >
                      <item.icon className={cn('w-4 h-4 shrink-0', active ? 'text-cyan-400' : '')} />
                      {!collapsed && (
                        <>
                          <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                          {count > 0 && (
                            <span className={cn(
                              'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                              item.badgeColor === 'red' ? 'bg-red-500/20 text-red-400' :
                              item.badgeColor === 'amber' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-cyan-500/20 text-cyan-400',
                            )}>
                              {count}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-white/5 p-3">
        <div className={cn('flex items-center gap-2.5 px-2 py-2 rounded-lg', collapsed ? 'justify-center' : '')}>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            RH
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#E2EDF8] truncate">Admin RH</p>
                <p className="text-[10px] text-[#6B8FAF] truncate">Responsable RH</p>
              </div>
              <Link href="/login" className="p-1 text-[#6B8FAF] hover:text-red-400 transition-colors" title="Déconnexion">
                <LogOut className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

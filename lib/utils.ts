import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, differenceInDays, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null, fmt = 'dd/MM/yyyy'): string {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, fmt, { locale: fr })
  } catch {
    return '-'
  }
}

export function formatRelative(date: string | Date | null): string {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return formatDistanceToNow(d, { addSuffix: true, locale: fr })
  } catch {
    return '-'
  }
}

export function getDaysLeft(date: string | null): number {
  if (!date) return 0
  try {
    return differenceInDays(parseISO(date), new Date())
  } catch {
    return 0
  }
}

export function getRiskColor(score: number): string {
  if (score >= 7) return 'danger'
  if (score >= 4) return 'warning'
  return 'success'
}

export function getRiskLabel(score: number): string {
  if (score >= 7) return 'Élevé'
  if (score >= 4) return 'Moyen'
  return 'Faible'
}

export function getDaysLeftColor(days: number): string {
  if (days < 7) return 'text-red-400'
  if (days < 15) return 'text-amber-400'
  return 'text-emerald-400'
}

export function getDaysLeftBg(days: number): string {
  if (days < 7) return 'bg-red-500/10 text-red-400 border-red-500/20'
  if (days < 15) return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
}

export function getScoreBarColor(score: number): string {
  if (score >= 7) return '#EF4444'
  if (score >= 4) return '#F59E0B'
  return '#10B981'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatSheetsUrls(raw: string): string[] {
  return raw
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n) + '…' : str
}

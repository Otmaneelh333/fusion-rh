'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { subMonths, format, parseISO, isSameMonth } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { Collaborateur } from '@/types'

interface Props {
  data: Collaborateur[]
}

export function MonthlyClosedLine({ data }: Props) {
  const now = new Date()
  const months = Array.from({ length: 6 }, (_, i) => subMonths(now, 5 - i))

  const chartData = months.map((m) => ({
    name: format(m, 'MMM', { locale: fr }),
    clos: data.filter(
      (d) => d.statut === 'clos' && d.updated_at && isSameMonth(parseISO(d.updated_at), m),
    ).length,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, left: -24, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="name" tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#071828', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 8, color: '#E2EDF8', fontSize: 12 }}
          cursor={{ stroke: 'rgba(6,182,212,0.15)' }}
        />
        <Line
          type="monotone"
          dataKey="clos"
          stroke="#06B6D4"
          strokeWidth={2}
          dot={{ fill: '#06B6D4', r: 3, strokeWidth: 0 }}
          activeDot={{ r: 4, fill: '#06B6D4' }}
          name="Dossiers clôturés"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

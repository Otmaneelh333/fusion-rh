'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { Collaborateur } from '@/types'

interface Props {
  data: Collaborateur[]
}

const STATUS_COLORS: Record<string, string> = {
  ouvert: '#06B6D4',
  en_cours: '#F59E0B',
  clos: '#6B8FAF',
  escalade: '#EF4444',
}

const STATUS_LABELS: Record<string, string> = {
  ouvert: 'Ouvert',
  en_cours: 'En cours',
  clos: 'Clôturé',
  escalade: 'Escaladé',
}

export function ProcessusStatusPie({ data }: Props) {
  const counts: Record<string, number> = {}
  data.forEach((d) => {
    counts[d.statut] = (counts[d.statut] ?? 0) + 1
  })

  const chartData = Object.entries(counts).map(([k, v]) => ({
    name: STATUS_LABELS[k] ?? k,
    value: v,
    color: STATUS_COLORS[k] ?? '#6B8FAF',
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((entry, idx) => (
            <Cell key={idx} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#071828', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 8, color: '#E2EDF8', fontSize: 12 }}
          formatter={(v: number, name: string) => [v, name]}
        />
        <Legend
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: '#6B8FAF', paddingTop: 8 }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

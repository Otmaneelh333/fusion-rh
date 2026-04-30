'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getScoreBarColor, truncate } from '@/lib/utils'
import type { ScoreRisque } from '@/types'

interface Props {
  data: ScoreRisque[]
}

export function RiskScoreChart({ data }: Props) {
  const chartData = data.slice(0, 8).map((s) => ({
    name: s.collaborateur?.nom ? truncate(s.collaborateur.nom.split(' ')[0], 10) : s.dossier_id,
    score: s.score_risque,
    color: getScoreBarColor(s.score_risque),
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -24, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="name" tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 10]} tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#071828', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 8, color: '#E2EDF8', fontSize: 12 }}
          cursor={{ fill: 'rgba(6,182,212,0.05)' }}
          formatter={(v: number) => [`${v}/10`, 'Score']}
        />
        <Bar dataKey="score" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, idx) => (
            <Cell key={idx} fill={entry.color} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

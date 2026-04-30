'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const MOCK_DATA = [
  { dept: 'RH', actifs: 5, clos: 3, escalades: 1 },
  { dept: 'IT', actifs: 2, clos: 2, escalades: 0 },
  { dept: 'Manager', actifs: 4, clos: 1, escalades: 2 },
  { dept: 'DG', actifs: 1, clos: 0, escalades: 1 },
]

export function DepartmentKPIBar() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={MOCK_DATA} margin={{ top: 4, right: 8, left: -24, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="dept" tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6B8FAF', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#071828', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 8, color: '#E2EDF8', fontSize: 12 }}
          cursor={{ fill: 'rgba(6,182,212,0.05)' }}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: '#6B8FAF' }} />
        <Bar dataKey="actifs" fill="#06B6D4" radius={[3, 3, 0, 0]} name="Actifs" fillOpacity={0.85} />
        <Bar dataKey="clos" fill="#10B981" radius={[3, 3, 0, 0]} name="Clôturés" fillOpacity={0.85} />
        <Bar dataKey="escalades" fill="#EF4444" radius={[3, 3, 0, 0]} name="Escaladés" fillOpacity={0.85} />
      </BarChart>
    </ResponsiveContainer>
  )
}

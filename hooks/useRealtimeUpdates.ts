'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

const TABLES = [
  'collaborateurs',
  'periodes_essai',
  'departs',
  'sous_etapes_depart',
  'conflits',
  'rappels_planifies',
  'contrats',
  'scores_risque',
] as const

export function useRealtimeUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const channels = TABLES.map((table) =>
      supabase
        .channel(`realtime:${table}`)
        .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
          queryClient.invalidateQueries({ queryKey: [table] })
        })
        .subscribe(),
    )

    return () => {
      channels.forEach((ch) => supabase.removeChannel(ch))
    }
  }, [queryClient])
}

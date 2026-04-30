import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { PeriodeEssai } from '@/types'

const MOCK: PeriodeEssai[] = [
  {
    id: 1, dossier_id: 'DOS-001',
    date_debut: '2024-01-15T08:00:00Z',
    date_fin: '2024-05-05T23:59:59Z',
    alerte_j30: '2024-04-05T08:00:00Z',
    alerte_j7: '2024-04-28T08:00:00Z',
    statut: 'en_cours', decision: null, decision_date: null,
    score_risque: 7, recommandation_ia: 'Entretien urgent recommandé avant la fin de la période.',
    created_at: '2024-01-15T08:00:00Z', updated_at: '2024-04-11T10:00:00Z',
  },
  {
    id: 2, dossier_id: 'DOS-002',
    date_debut: '2024-02-01T08:00:00Z',
    date_fin: '2024-05-15T23:59:59Z',
    alerte_j30: '2024-04-15T08:00:00Z',
    alerte_j7: null,
    statut: 'en_cours', decision: null, decision_date: null,
    score_risque: 4, recommandation_ia: 'Performances en amélioration. Titularisation envisageable.',
    created_at: '2024-02-01T08:00:00Z', updated_at: '2024-04-08T10:00:00Z',
  },
  {
    id: 3, dossier_id: 'DOS-004',
    date_debut: '2024-03-01T08:00:00Z',
    date_fin: '2024-04-01T23:59:59Z',
    alerte_j30: null, alerte_j7: null,
    statut: 'validee', decision: 'titulariser', decision_date: '2024-04-01T10:00:00Z',
    score_risque: 3, recommandation_ia: 'Titularisation validée.',
    created_at: '2024-03-01T08:00:00Z', updated_at: '2024-04-01T10:00:00Z',
  },
  {
    id: 4, dossier_id: 'DOS-005',
    date_debut: '2024-01-10T08:00:00Z',
    date_fin: '2024-05-03T23:59:59Z',
    alerte_j30: '2024-04-03T08:00:00Z',
    alerte_j7: '2024-04-26T08:00:00Z',
    statut: 'en_cours', decision: null, decision_date: null,
    score_risque: 9, recommandation_ia: 'Rupture recommandée. Préparer documentation.',
    created_at: '2024-01-10T08:00:00Z', updated_at: '2024-04-11T10:00:00Z',
  },
]

export function usePeriodessai() {
  return useQuery<PeriodeEssai[]>({
    queryKey: ['periodes_essai'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('periodes_essai')
        .select('*, collaborateur:collaborateurs(*)')
        .order('date_fin', { ascending: true })
      if (error) throw error
      return (data?.length ? data : MOCK) as PeriodeEssai[]
    },
    staleTime: 30_000,
  })
}

export function usePeriodeEssai(id: string) {
  return useQuery<PeriodeEssai | null>({
    queryKey: ['periodes_essai', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('periodes_essai')
        .select('*, collaborateur:collaborateurs(*)')
        .eq('dossier_id', id)
        .single()
      if (error) return MOCK.find((m) => m.dossier_id === id) ?? null
      return data as PeriodeEssai
    },
    enabled: !!id,
  })
}

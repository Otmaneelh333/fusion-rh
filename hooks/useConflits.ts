import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Conflit } from '@/types'

const MOCK: Conflit[] = [
  {
    conflit_id: 'CON-001', dossier_id: 'DOS-001',
    parties: 'amina.benali@corp.ma, mgr@corp.ma',
    type_conflit: 'Interpersonnel', gravite: 3, escalade_dg: false,
    statut: 'ouvert', resolution: null,
    strategie_ia: 'Médiation recommandée. Organiser une séance de médiation entre les parties dans les 5 jours ouvrables.',
    date_ouverture: '2024-04-05T10:00:00Z', date_cloture: null,
    created_at: '2024-04-05T10:00:00Z', updated_at: '2024-04-05T10:00:00Z',
  },
  {
    conflit_id: 'CON-002', dossier_id: 'DOS-005',
    parties: 'n.cherkaoui@corp.ma, mgr@corp.ma, drh@corp.ma',
    type_conflit: 'Harcèlement', gravite: 5, escalade_dg: true,
    statut: 'escalade', resolution: null,
    strategie_ia: 'Escalade DG immédiate requise. Suspendre les interactions directes entre les parties.',
    date_ouverture: '2024-04-01T10:00:00Z', date_cloture: null,
    created_at: '2024-04-01T10:00:00Z', updated_at: '2024-04-11T10:00:00Z',
  },
  {
    conflit_id: 'CON-003', dossier_id: 'DOS-002',
    parties: 'karim.bouzidi@corp.ma, mgr2@corp.ma',
    type_conflit: 'Performance', gravite: 2, escalade_dg: false,
    statut: 'resolu', resolution: 'Plan d\'amélioration mis en place. Suivi mensuel prévu.',
    strategie_ia: 'Plan de performance individuel recommandé.',
    date_ouverture: '2024-03-15T10:00:00Z', date_cloture: '2024-04-01T10:00:00Z',
    created_at: '2024-03-15T10:00:00Z', updated_at: '2024-04-01T10:00:00Z',
  },
]

export function useConflits() {
  return useQuery<Conflit[]>({
    queryKey: ['conflits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conflits')
        .select('*, collaborateur:collaborateurs(*)')
        .order('date_ouverture', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK) as Conflit[]
    },
    staleTime: 30_000,
  })
}

export function useConflit(id: string) {
  return useQuery<Conflit | null>({
    queryKey: ['conflits', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conflits')
        .select('*, collaborateur:collaborateurs(*)')
        .eq('conflit_id', id)
        .single()
      if (error) return MOCK.find((m) => m.conflit_id === id) ?? null
      return data as Conflit
    },
    enabled: !!id,
  })
}

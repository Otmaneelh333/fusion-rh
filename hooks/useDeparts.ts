import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Depart, SousEtapeDepart } from '@/types'

const MOCK_ETAPES: SousEtapeDepart[] = [
  { id: 1, depart_id: 'DEP-001', equipe: 'IT', tache: 'Révocation accès systèmes', delai_h: 24, statut: 'done', deadline: '2024-04-10T18:00:00Z', completed_at: '2024-04-10T14:00:00Z', created_at: '2024-04-08T08:00:00Z' },
  { id: 2, depart_id: 'DEP-001', equipe: 'Paie', tache: 'Calcul solde de tout compte', delai_h: 48, statut: 'pending', deadline: '2024-04-12T18:00:00Z', completed_at: null, created_at: '2024-04-08T08:00:00Z' },
  { id: 3, depart_id: 'DEP-001', equipe: 'MG', tache: 'Entretien de départ', delai_h: 72, statut: 'pending', deadline: '2024-04-13T18:00:00Z', completed_at: null, created_at: '2024-04-08T08:00:00Z' },
  { id: 4, depart_id: 'DEP-002', equipe: 'IT', tache: 'Archivage données', delai_h: 24, statut: 'done', deadline: '2024-04-09T18:00:00Z', completed_at: '2024-04-09T10:00:00Z', created_at: '2024-04-07T08:00:00Z' },
  { id: 5, depart_id: 'DEP-002', equipe: 'Paie', tache: 'Régularisation paie', delai_h: 48, statut: 'done', deadline: '2024-04-11T18:00:00Z', completed_at: '2024-04-11T09:00:00Z', created_at: '2024-04-07T08:00:00Z' },
  { id: 6, depart_id: 'DEP-002', equipe: 'MG', tache: 'Restitution matériel', delai_h: 24, statut: 'pending', deadline: '2024-04-14T18:00:00Z', completed_at: null, created_at: '2024-04-07T08:00:00Z' },
]

const MOCK_DEPARTS: Depart[] = [
  {
    depart_id: 'DEP-001', dossier_id: 'DOS-003', motif: 'Démission', statut: 'en_cours',
    date_init: '2024-04-08T08:00:00Z', date_cloture: null, created_at: '2024-04-08T08:00:00Z',
    sous_etapes: MOCK_ETAPES.filter((e) => e.depart_id === 'DEP-001'),
  },
  {
    depart_id: 'DEP-002', dossier_id: 'DOS-004', motif: 'Fin de contrat', statut: 'en_cours',
    date_init: '2024-04-07T08:00:00Z', date_cloture: null, created_at: '2024-04-07T08:00:00Z',
    sous_etapes: MOCK_ETAPES.filter((e) => e.depart_id === 'DEP-002'),
  },
]

export function useDeparts() {
  return useQuery<Depart[]>({
    queryKey: ['departs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('departs')
        .select('*, collaborateur:collaborateurs(*), sous_etapes:sous_etapes_depart(*)')
        .order('date_init', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK_DEPARTS) as Depart[]
    },
    staleTime: 30_000,
  })
}

export function useDepart(id: string) {
  return useQuery<Depart | null>({
    queryKey: ['departs', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('departs')
        .select('*, collaborateur:collaborateurs(*), sous_etapes:sous_etapes_depart(*)')
        .eq('depart_id', id)
        .single()
      if (error) return MOCK_DEPARTS.find((m) => m.depart_id === id) ?? null
      return data as Depart
    },
    enabled: !!id,
  })
}

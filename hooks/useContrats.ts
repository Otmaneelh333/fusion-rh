import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Contrat } from '@/types'

const MOCK: Contrat[] = [
  { id: 1, dossier_id: 'DOS-001', type_contrat: 'CDI', date_debut: '2024-01-15', date_fin: null, statut: 'actif', flag_alerte: false, urgence: null, recommandation_ia: null, motif_ia: null, created_at: '2024-01-15T08:00:00Z', updated_at: '2024-01-15T08:00:00Z' },
  { id: 2, dossier_id: 'DOS-002', type_contrat: 'CDD', date_debut: '2024-02-01', date_fin: '2024-07-31', statut: 'actif', flag_alerte: true, urgence: 'Moyen', recommandation_ia: 'Renouveler', motif_ia: 'Fin de contrat dans 90 jours. Évaluation positive.', created_at: '2024-02-01T08:00:00Z', updated_at: '2024-04-08T10:00:00Z' },
  { id: 3, dossier_id: 'DOS-004', type_contrat: 'Stage', date_debut: '2024-03-01', date_fin: '2024-06-01', statut: 'actif', flag_alerte: true, urgence: 'Élevé', recommandation_ia: 'Convertir en CDI', motif_ia: 'Stagiaire performant. Conversion recommandée.', created_at: '2024-03-01T08:00:00Z', updated_at: '2024-04-05T10:00:00Z' },
  { id: 4, dossier_id: 'DOS-003', type_contrat: 'CDI', date_debut: '2023-11-01', date_fin: null, statut: 'resilie', flag_alerte: false, urgence: null, recommandation_ia: null, motif_ia: null, created_at: '2023-11-01T08:00:00Z', updated_at: '2024-04-08T10:00:00Z' },
]

export function useContrats() {
  return useQuery<Contrat[]>({
    queryKey: ['contrats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contrats')
        .select('*, collaborateur:collaborateurs(*)')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK) as Contrat[]
    },
    staleTime: 30_000,
  })
}

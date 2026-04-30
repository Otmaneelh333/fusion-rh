import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { ScoreRisque } from '@/types'

const MOCK: ScoreRisque[] = [
  { id: 1, dossier_id: 'DOS-005', score_risque: 9, niveau_risque: 'Élevé', recommandation_ia: 'Rupture recommandée. Préparer documentation RH complète.', analyse_date: '2024-04-11T10:00:00Z' },
  { id: 2, dossier_id: 'DOS-001', score_risque: 7, niveau_risque: 'Élevé', recommandation_ia: 'Surveiller les absences. Entretien urgent recommandé.', analyse_date: '2024-04-10T10:00:00Z' },
  { id: 3, dossier_id: 'DOS-002', score_risque: 4, niveau_risque: 'Moyen', recommandation_ia: 'Suivre les objectifs du trimestre. Coaching suggéré.', analyse_date: '2024-04-08T10:00:00Z' },
  { id: 4, dossier_id: 'DOS-004', score_risque: 3, niveau_risque: 'Faible', recommandation_ia: 'Bonne intégration. Évaluation positive.', analyse_date: '2024-04-05T10:00:00Z' },
  { id: 5, dossier_id: 'DOS-003', score_risque: 2, niveau_risque: 'Faible', recommandation_ia: 'Profil stable. Renouvellement recommandé.', analyse_date: '2024-04-01T10:00:00Z' },
]

export function useScoresRisque() {
  return useQuery<ScoreRisque[]>({
    queryKey: ['scores_risque'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('scores_risque')
        .select('*, collaborateur:collaborateurs(*)')
        .order('score_risque', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK) as ScoreRisque[]
    },
    staleTime: 30_000,
  })
}

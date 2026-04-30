import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Collaborateur } from '@/types'

const MOCK: Collaborateur[] = [
  {
    dossier_id: 'DOS-001', nom: 'Amina Benali', email: 'amina.benali@corp.ma',
    contrat_type: 'CDI', type_parcours: 'periode_essai', statut: 'en_cours',
    date_debut: '2024-01-15', responsable_rh: 'Sara Idrissi', email_manager: 'mgr@corp.ma',
    score_risque: 7, niveau_risque: 'Élevé', recommandation_ia: 'Surveiller les absences et planifier un entretien.',
    last_analysis: '2024-04-10T10:00:00Z', created_at: '2024-01-15T08:00:00Z', updated_at: '2024-04-10T10:00:00Z',
  },
  {
    dossier_id: 'DOS-002', nom: 'Karim Bouzidi', email: 'karim.bouzidi@corp.ma',
    contrat_type: 'CDD', type_parcours: 'periode_essai', statut: 'en_cours',
    date_debut: '2024-02-01', responsable_rh: 'Sara Idrissi', email_manager: 'mgr2@corp.ma',
    score_risque: 4, niveau_risque: 'Moyen', recommandation_ia: 'Suivre les objectifs du trimestre.',
    last_analysis: '2024-04-08T10:00:00Z', created_at: '2024-02-01T08:00:00Z', updated_at: '2024-04-08T10:00:00Z',
  },
  {
    dossier_id: 'DOS-003', nom: 'Fatima Zahra El Mansouri', email: 'fz.elmansouri@corp.ma',
    contrat_type: 'CDI', type_parcours: 'renouvellement', statut: 'ouvert',
    date_debut: '2023-11-01', responsable_rh: 'Sara Idrissi', email_manager: 'mgr@corp.ma',
    score_risque: 2, niveau_risque: 'Faible', recommandation_ia: 'Profil stable. Renouvellement recommandé.',
    last_analysis: '2024-04-01T10:00:00Z', created_at: '2023-11-01T08:00:00Z', updated_at: '2024-04-01T10:00:00Z',
  },
  {
    dossier_id: 'DOS-004', nom: 'Youssef Tazi', email: 'y.tazi@corp.ma',
    contrat_type: 'Stage', type_parcours: 'periode_essai', statut: 'clos',
    date_debut: '2024-03-01', responsable_rh: 'Sara Idrissi', email_manager: 'mgr3@corp.ma',
    score_risque: 3, niveau_risque: 'Faible', recommandation_ia: 'Bonne intégration, évaluation positive.',
    last_analysis: '2024-04-05T10:00:00Z', created_at: '2024-03-01T08:00:00Z', updated_at: '2024-04-12T10:00:00Z',
  },
  {
    dossier_id: 'DOS-005', nom: 'Nadia Cherkaoui', email: 'n.cherkaoui@corp.ma',
    contrat_type: 'CDI', type_parcours: 'periode_essai', statut: 'escalade',
    date_debut: '2024-01-10', responsable_rh: 'Sara Idrissi', email_manager: 'mgr@corp.ma',
    score_risque: 9, niveau_risque: 'Élevé', recommandation_ia: 'Rupture recommandée. Préparer documentation RH.',
    last_analysis: '2024-04-11T10:00:00Z', created_at: '2024-01-10T08:00:00Z', updated_at: '2024-04-11T10:00:00Z',
  },
]

export function useCollaborateurs() {
  return useQuery<Collaborateur[]>({
    queryKey: ['collaborateurs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('collaborateurs').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK) as Collaborateur[]
    },
    staleTime: 30_000,
  })
}

export function useCollaborateur(id: string) {
  return useQuery<Collaborateur | null>({
    queryKey: ['collaborateurs', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('collaborateurs').select('*').eq('dossier_id', id).single()
      if (error) return MOCK.find((m) => m.dossier_id === id) ?? null
      return data as Collaborateur
    },
    enabled: !!id,
  })
}

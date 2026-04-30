import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { RappelPlanifie } from '@/types'

const MOCK: RappelPlanifie[] = [
  { rappel_id: 1, dossier_id: 'DOS-001', type_rappel: 'Alerte J-7 période essai', date_rappel: '2024-04-28T08:00:00Z', niveau: 3, destinataire: 'mgr@corp.ma', envoye: true, sent_at: '2024-04-28T08:01:00Z', source_workflow: 'WF-01', created_at: '2024-04-28T08:00:00Z' },
  { rappel_id: 2, dossier_id: 'DOS-002', type_rappel: 'Alerte J-30 période essai', date_rappel: '2024-04-15T08:00:00Z', niveau: 1, destinataire: 'mgr2@corp.ma', envoye: true, sent_at: '2024-04-15T08:01:00Z', source_workflow: 'WF-01', created_at: '2024-04-15T08:00:00Z' },
  { rappel_id: 3, dossier_id: 'DOS-005', type_rappel: 'Escalade conflit', date_rappel: '2024-05-01T09:00:00Z', niveau: 3, destinataire: 'dg@corp.ma', envoye: false, sent_at: null, source_workflow: 'WF-03', created_at: '2024-04-11T10:00:00Z' },
  { rappel_id: 4, dossier_id: 'DOS-003', type_rappel: 'Relance départ', date_rappel: '2024-04-30T09:00:00Z', niveau: 2, destinataire: 'mgr@corp.ma', envoye: false, sent_at: null, source_workflow: 'WF-02', created_at: '2024-04-10T10:00:00Z' },
]

export function useRappels() {
  return useQuery<RappelPlanifie[]>({
    queryKey: ['rappels_planifies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rappels_planifies')
        .select('*, collaborateur:collaborateurs(*)')
        .order('date_rappel', { ascending: false })
      if (error) throw error
      return (data?.length ? data : MOCK) as RappelPlanifie[]
    },
    staleTime: 30_000,
  })
}

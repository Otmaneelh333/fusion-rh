export interface Collaborateur {
  dossier_id: string
  nom: string
  email: string
  contrat_type: 'CDI' | 'CDD' | 'Stage' | 'Freelance'
  type_parcours: 'periode_essai' | 'renouvellement'
  statut: 'ouvert' | 'en_cours' | 'clos' | 'escalade'
  date_debut: string | null
  responsable_rh: string | null
  email_manager: string | null
  score_risque: number
  niveau_risque: 'Faible' | 'Moyen' | 'Élevé'
  recommandation_ia: string | null
  last_analysis: string | null
  created_at: string
  updated_at: string
}

export interface PeriodeEssai {
  id: number
  dossier_id: string
  date_debut: string
  date_fin: string
  alerte_j30: string | null
  alerte_j7: string | null
  statut: 'en_cours' | 'validee' | 'rompue' | 'prolongee'
  decision: 'titulariser' | 'rompre' | 'prolonger' | null
  decision_date: string | null
  score_risque: number
  recommandation_ia: string | null
  created_at: string
  updated_at: string
  collaborateur?: Collaborateur
}

export interface Depart {
  depart_id: string
  dossier_id: string
  motif: string | null
  statut: 'en_cours' | 'clos' | 'annule'
  date_init: string
  date_cloture: string | null
  created_at: string
  collaborateur?: Collaborateur
  sous_etapes?: SousEtapeDepart[]
}

export interface SousEtapeDepart {
  id: number
  depart_id: string
  equipe: 'IT' | 'Paie' | 'MG'
  tache: string
  delai_h: number
  statut: 'pending' | 'done' | 'late'
  deadline: string | null
  completed_at: string | null
  created_at: string
}

export interface Conflit {
  conflit_id: string
  dossier_id: string | null
  parties: string
  type_conflit: string
  gravite: 1 | 2 | 3 | 4 | 5
  escalade_dg: boolean
  statut: 'ouvert' | 'en_cours' | 'resolu' | 'non_resolu' | 'escalade'
  resolution: string | null
  strategie_ia: string | null
  date_ouverture: string
  date_cloture: string | null
  created_at: string
  updated_at: string
  collaborateur?: Collaborateur
}

export interface Contrat {
  id: number
  dossier_id: string
  type_contrat: string
  date_debut: string
  date_fin: string | null
  statut: 'actif' | 'expire' | 'renouvele' | 'resilie'
  flag_alerte: boolean
  urgence: 'Faible' | 'Moyen' | 'Élevé' | null
  recommandation_ia: string | null
  motif_ia: string | null
  created_at: string
  updated_at: string
  collaborateur?: Collaborateur
}

export interface RappelPlanifie {
  rappel_id: number
  dossier_id: string | null
  type_rappel: string
  date_rappel: string
  niveau: 1 | 2 | 3
  destinataire: string
  envoye: boolean
  sent_at: string | null
  source_workflow: string | null
  created_at: string
  collaborateur?: Collaborateur
}

export interface ScoreRisque {
  id: number
  dossier_id: string
  score_risque: number
  niveau_risque: 'Faible' | 'Moyen' | 'Élevé'
  recommandation_ia: string | null
  analyse_date: string
  collaborateur?: Collaborateur
}

export type ContratType = 'CDI' | 'CDD' | 'Stage' | 'Freelance'
export type TypeParcours = 'periode_essai' | 'renouvellement'
export type TypeConflit = 'Interpersonnel' | 'Performance' | 'Harcèlement' | 'Disciplinaire'
export type NiveauRisque = 'Faible' | 'Moyen' | 'Élevé'

export interface DossierPayload {
  nom: string
  email: string
  contrat_type: ContratType
  type_parcours: TypeParcours
  date_debut: string
  responsable_rh: string
  email_manager: string
}

export interface ConflitPayload {
  dossier_id: string | null
  parties: string
  type_conflit: string
  gravite: number
  escalade_dg: boolean
  statut: 'ouvert'
  date_ouverture: string
}

export interface ValidationPayload {
  dossier_id: string
  etape_id: string
  decision: 'titulariser' | 'rompre' | 'prolonger'
  commentaire: string
  manager_email: string
  timestamp: string
}

export interface ResolutionPayload {
  dossier_id: string
  decision: 'resolu' | 'non_resolu'
  resolution_details: string
  acteur_email: string
  timestamp: string
}

export interface AckPayload {
  dossier_id: string
  acteur: 'it' | 'paie' | 'mg'
  statut: 'done'
  timestamp: string
}

export interface AdminSettings {
  webhook_dossier_url: string
  webhook_conflit_url: string
  sheets_kpi_urls: string
}

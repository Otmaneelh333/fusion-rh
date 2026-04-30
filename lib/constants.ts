export const WEBHOOK_PATHS = {
  RH_EVENT_ROUTER: 'webhook-dn9cxjmfu32bzm63yxp32h5m/rh',
  WF03_CONFLIT: 'webhook-ppqy7fpthzzlrks5fpurgtta/hr/conflict/open',
  WF01_CALLBACK_VALIDATION: 'wf01-callback-validation',
  WF02_ACK_IT: 'wf02-ack-it',
  WF02_ACK_PAIE: 'wf02-ack-paie',
  WF02_ACK_MG: 'wf02-ack-mg',
  WF03_CALLBACK_RESOLUTION: 'wf03-callback-resolution',
  RELANCE_MANUELLE: 'relance-manuelle',
  WF05_ESCALADE: 'wf05-escalade',
} as const

export const STATUS_LABELS: Record<string, string> = {
  ouvert: 'Ouvert',
  en_cours: 'En cours',
  clos: 'Clôturé',
  escalade: 'Escaladé',
  validee: 'Validée',
  rompue: 'Rompue',
  prolongee: 'Prolongée',
  resolu: 'Résolu',
  non_resolu: 'Non résolu',
  actif: 'Actif',
  expire: 'Expiré',
  renouvele: 'Renouvelé',
  resilie: 'Résilié',
  pending: 'En attente',
  done: 'Terminé',
  late: 'En retard',
}

export const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray' | 'purple'> = {
  ouvert: 'info',
  en_cours: 'warning',
  clos: 'gray',
  escalade: 'danger',
  validee: 'success',
  rompue: 'danger',
  prolongee: 'purple',
  resolu: 'success',
  non_resolu: 'danger',
  actif: 'success',
  expire: 'danger',
  renouvele: 'info',
  resilie: 'gray',
  pending: 'gray',
  done: 'success',
  late: 'danger',
}

export const CONTRAT_TYPES = ['CDI', 'CDD', 'Stage', 'Freelance'] as const
export const TYPE_PARCOURS = [
  { value: 'periode_essai', label: "Période d'essai" },
  { value: 'renouvellement', label: 'Renouvellement' },
] as const
export const TYPE_CONFLIT_OPTIONS = [
  'Interpersonnel',
  'Performance',
  'Harcèlement',
  'Disciplinaire',
] as const
export const GRAVITE_LABELS: Record<number, string> = {
  1: 'Très faible',
  2: 'Faible',
  3: 'Modéré',
  4: 'Grave',
  5: 'Critique',
}
export const NIVEAU_LABELS = ['Faible', 'Moyen', 'Élevé'] as const

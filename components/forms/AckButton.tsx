'use client'

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import { fusionPost } from '@/lib/fusionai'
import { WEBHOOK_PATHS } from '@/lib/constants'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Team = 'it' | 'paie' | 'mg'

interface AckButtonProps {
  dossierId: string
  team: Team
  disabled?: boolean
}

const teamConfig: Record<Team, { label: string; path: string; color: string }> = {
  it: { label: 'Confirmer IT', path: WEBHOOK_PATHS.WF02_ACK_IT, color: 'text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10' },
  paie: { label: 'Confirmer Paie', path: WEBHOOK_PATHS.WF02_ACK_PAIE, color: 'text-violet-400 border-violet-500/30 hover:bg-violet-500/10' },
  mg: { label: 'Confirmer MG', path: WEBHOOK_PATHS.WF02_ACK_MG, color: 'text-amber-400 border-amber-500/30 hover:bg-amber-500/10' },
}

export function AckButton({ dossierId, team, disabled = false }: AckButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const qc = useQueryClient()
  const config = teamConfig[team]
  if (!config) return null
  const { label, path, color } = config

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await fusionPost(path, {
        dossier_id: dossierId,
        acteur: team,
        statut: 'done',
        timestamp: new Date().toISOString(),
      })
      toast.success(`${label.replace('Confirmer ', '')} : étape confirmée`)
      qc.invalidateQueries({ queryKey: ['departs'] })
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la confirmation')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <button
          onClick={() => setOpen(true)}
          disabled={disabled}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed',
            color,
          )}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {label}
        </button>
        <WebhookTag path={path} />
      </div>

      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        loading={loading}
        title={`Confirmer l'étape ${team.toUpperCase()}`}
        description={`Vous confirmez la réalisation de l'étape ${team.toUpperCase()} pour ce dossier. Cette action est irréversible.`}
        confirmLabel={label}
        variant="warning"
      />
    </>
  )
}

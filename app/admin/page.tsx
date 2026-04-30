'use client'

import { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { AlertBanner } from '@/components/ui/AlertBanner'
import { WebhookTag } from '@/components/ui/WebhookTag'
import { toast } from 'react-hot-toast'
import { Save, Webhook, BarChart3, Eye, EyeOff, TestTube2, RefreshCw, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AdminSettings } from '@/types'

const STORAGE_KEY = 'fusion_rh_admin_settings'

const DEFAULT_SETTINGS: AdminSettings = {
  webhook_dossier_url: '',
  webhook_conflit_url: '',
  sheets_kpi_urls: '',
}

export default function AdminPage() {
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)
  const [showSecrets, setShowSecrets] = useState(false)
  const [testingDossier, setTestingDossier] = useState(false)
  const [testingConflit, setTestingConflit] = useState(false)
  const [testResults, setTestResults] = useState<Record<string, 'success' | 'error' | null>>({})

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setSettings(JSON.parse(raw))
    } catch {}
  }, [])

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setSaved(true)
      toast.success('Paramètres sauvegardés')
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast.error('Erreur lors de la sauvegarde')
    }
  }

  const handleTest = async (type: 'dossier' | 'conflit') => {
    const url = type === 'dossier' ? settings.webhook_dossier_url : settings.webhook_conflit_url
    if (!url) {
      toast.error('URL webhook vide')
      return
    }

    const setter = type === 'dossier' ? setTestingDossier : setTestingConflit
    setter(true)
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true, source: 'fusion-rh-admin', timestamp: new Date().toISOString() }),
      })
      setTestResults((r) => ({ ...r, [type]: res.ok ? 'success' : 'error' }))
      if (res.ok) toast.success(`Webhook ${type} : réponse ${res.status}`)
      else toast.error(`Webhook ${type} : erreur ${res.status}`)
    } catch (err) {
      setTestResults((r) => ({ ...r, [type]: 'error' }))
      toast.error(`Webhook ${type} : inaccessible`)
    } finally {
      setter(false)
    }
  }

  const sheetsUrls = settings.sheets_kpi_urls
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="font-syne font-bold text-2xl">Paramètres admin</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Configuration des webhooks Fusion AI et des sources de données KPI</p>
        </div>

        <AlertBanner
          type="info"
          title="Ces paramètres sont stockés localement dans votre navigateur."
          description="Pour une configuration partagée, utilisez des variables d'environnement (.env.local)."
          dismissible
        />

        {/* Webhook dossier */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Webhook className="w-4 h-4 text-cyan-400" />
            <h2 className="font-syne font-semibold text-sm">Webhook - Créer dossier</h2>
            <WebhookTag path="webhook-dn9cxjmfu32bzm63yxp32h5m/rh" className="ml-auto" />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            URL déclenchée lors de la soumission du formulaire &quot;Créer un dossier collaborateur&quot; (WF-00 → WF-01).
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type={showSecrets ? 'text' : 'password'}
                value={settings.webhook_dossier_url}
                onChange={(e) => setSettings((s) => ({ ...s, webhook_dossier_url: e.target.value }))}
                className="input-base w-full h-10 px-3 text-sm font-mono pr-10"
                placeholder="https://fusion-ai-api.medifus.dev/webhooks/webhook-.../data"
              />
              <button
                type="button"
                onClick={() => setShowSecrets(!showSecrets)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                {showSecrets ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              onClick={() => handleTest('dossier')}
              disabled={testingDossier || !settings.webhook_dossier_url}
              className="flex items-center gap-1.5 px-3 h-10 rounded-xl border border-white/10 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all disabled:opacity-40"
            >
              {testingDossier
                ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                : testResults.dossier === 'success'
                ? <Check className="w-3.5 h-3.5 text-emerald-400" />
                : testResults.dossier === 'error'
                ? <X className="w-3.5 h-3.5 text-red-400" />
                : <TestTube2 className="w-3.5 h-3.5" />}
              Tester
            </button>
          </div>
          <div className="rounded-xl bg-black/20 border border-white/5 p-3">
            <p className="text-xs text-[var(--text-muted)] mb-1">Exemple d&apos;URL valide :</p>
            <code className="text-xs font-mono text-cyan-400/80 break-all">
              https://fusion-ai-api.medifus.dev/webhooks/webhook-yap1zu6fgkh2dw58gqooihz0/data
            </code>
          </div>
        </div>

        {/* Webhook conflit */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Webhook className="w-4 h-4 text-red-400" />
            <h2 className="font-syne font-semibold text-sm">Webhook - Déclarer conflit</h2>
            <WebhookTag path="webhook-ppqy7fpthzzlrks5fpurgtta/hr/conflict/open" className="ml-auto" />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            URL déclenchée lors de la soumission du formulaire &quot;Déclarer un conflit&quot; (WF-03).
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type={showSecrets ? 'text' : 'password'}
                value={settings.webhook_conflit_url}
                onChange={(e) => setSettings((s) => ({ ...s, webhook_conflit_url: e.target.value }))}
                className="input-base w-full h-10 px-3 text-sm font-mono pr-10"
                placeholder="https://fusion-ai-api.medifus.dev/webhooks/webhook-.../data"
              />
              <button
                type="button"
                onClick={() => setShowSecrets(!showSecrets)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                {showSecrets ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              onClick={() => handleTest('conflit')}
              disabled={testingConflit || !settings.webhook_conflit_url}
              className="flex items-center gap-1.5 px-3 h-10 rounded-xl border border-white/10 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all disabled:opacity-40"
            >
              {testingConflit
                ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                : testResults.conflit === 'success'
                ? <Check className="w-3.5 h-3.5 text-emerald-400" />
                : testResults.conflit === 'error'
                ? <X className="w-3.5 h-3.5 text-red-400" />
                : <TestTube2 className="w-3.5 h-3.5" />}
              Tester
            </button>
          </div>
        </div>

        {/* Google Sheets KPI URLs */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <h2 className="font-syne font-semibold text-sm">Sources KPI - Google Sheets</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            URLs des Google Sheets publiés en CSV (séparées par une virgule). Utilisées pour alimenter les KPIs du dashboard.
          </p>
          <textarea
            value={settings.sheets_kpi_urls}
            onChange={(e) => setSettings((s) => ({ ...s, sheets_kpi_urls: e.target.value }))}
            rows={4}
            className="input-base w-full px-3 py-2.5 text-xs font-mono resize-none"
            placeholder={`https://docs.google.com/spreadsheets/d/e/xxx/pub?gid=0&single=true&output=csv,\nhttps://docs.google.com/spreadsheets/d/e/yyy/pub?gid=0&single=true&output=csv`}
          />
          <div className="rounded-xl bg-black/20 border border-white/5 p-3">
            <p className="text-xs text-[var(--text-muted)] mb-1">Exemple :</p>
            <code className="text-xs font-mono text-cyan-400/80 break-all">
              {`https://docs.google.com/spreadsheets/d/e/2PACX-1vRvqSQVihspXym2HRNqePcQvAfggcFz9Ks.../pub?gid=0&single=true&output=csv`}
            </code>
          </div>

          {sheetsUrls.length > 0 && (
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-2">{sheetsUrls.length} URL(s) configurée(s) :</p>
              <div className="space-y-1.5">
                {sheetsUrls.map((url, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white/3 border border-white/5">
                    <span className="text-xs text-[var(--text-muted)] shrink-0">#{i + 1}</span>
                    <code className="text-xs font-mono text-emerald-400/80 truncate flex-1">{url}</code>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-xs text-cyan-400 hover:underline"
                    >
                      Ouvrir
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Env vars reference */}
        <div className="card p-6 space-y-3">
          <h2 className="font-syne font-semibold text-sm mb-1">Variables d&apos;environnement (.env.local)</h2>
          <p className="text-xs text-[var(--text-muted)]">Pour surcharger ces paramètres au niveau serveur :</p>
          <div className="rounded-xl bg-black/30 border border-white/8 p-4 space-y-1.5">
            {[
              ['NEXT_PUBLIC_SUPABASE_URL', 'https://your-project.supabase.co'],
              ['NEXT_PUBLIC_SUPABASE_ANON_KEY', 'eyJ...'],
              ['NEXT_PUBLIC_FUSION_WEBHOOK_BASE', 'https://fusion-ai-api.medifus.dev/webhooks'],
              ['NEXT_PUBLIC_WEBHOOK_SECRET', 'your-secret'],
              ['WEBHOOK_SECRET', 'your-secret'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-2">
                <code className="text-xs font-mono text-cyan-400">{k}</code>
                <span className="text-[var(--text-muted)] text-xs">=</span>
                <code className="text-xs font-mono text-[var(--text-muted)]">{v}</code>
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className={cn(
              'flex items-center gap-2 px-6 h-10 rounded-xl font-semibold text-sm transition-all',
              saved
                ? 'bg-emerald-500/90 text-white'
                : 'bg-cyan-500/90 hover:bg-cyan-500 text-[#040F1C]',
            )}
          >
            {saved ? <><Check className="w-4 h-4" />Sauvegardé</> : <><Save className="w-4 h-4" />Sauvegarder</>}
          </button>
        </div>
      </div>
    </AppShell>
  )
}

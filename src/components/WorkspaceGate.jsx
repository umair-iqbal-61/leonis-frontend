import { useState } from 'react'
import { CareHeading, CareState } from './tracking/CareView'
import { Navigate } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import { useLanguage } from '../hooks/useLanguage'
import { workspaceText } from '../lib/workspace'
import { marketButton, marketPrimary } from '../lib/marketplace'
export default function WorkspaceGate({ required, home = false, children }) {
  const workspace = useWorkspace(), { language } = useLanguage()
  const t = (key, params) => workspaceText(language, key, params)
  const [busy, setBusy] = useState(false), [error, setError] = useState(false)
  if (workspace.status === 'error') return <div role="alert"><p>{t('failed')}</p><button className={`${marketButton} mt-4`} onClick={workspace.reload}>{t('retry')}</button></div>
  if (workspace.status !== 'ready') return <CareState kind="loading">{t('loading')}</CareState>
  if (home) return <Navigate to={workspace.home} replace />
  if (!required || workspace.activeWorkspace === required) return children
  const enabled = workspace.workspaces.includes(required)
  return <section className="v2-panel max-w-170"><CareHeading as="h1" icon={required === 'PETS' ? 'pets' : 'cattle'} title={t('notActive', { workspace: t(required) })}
    description={t(required === 'PETS' ? 'petsHint' : 'livestockHint')} />
    {error && <p role="alert" className="v2-feedback mt-4">{t('failed')}</p>}
    <button className={`${marketPrimary} mt-6`} disabled={busy} onClick={async () => {
      setBusy(true); setError(false)
      try { await workspace.update({ workspaces: enabled ? workspace.workspaces : [...workspace.workspaces, required], activeWorkspace: required }) }
      catch { setError(true) } finally { setBusy(false) }
    }}>{busy ? t('saving') : t(enabled ? 'open' : 'enable', { workspace: t(required) })}</button>
  </section>
}

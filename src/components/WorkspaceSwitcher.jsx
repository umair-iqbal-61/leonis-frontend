import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import { useLanguage } from '../hooks/useLanguage'
import { workspaceText, workspaceHome } from '../lib/workspace'
export default function WorkspaceSwitcher({ onNavigate }) {
  const workspace = useWorkspace(), { language } = useLanguage(), navigate = useNavigate()
  const t = key => workspaceText(language, key)
  const id = useId()
  const [busy, setBusy] = useState(false), [error, setError] = useState(false)
  if (workspace.status !== 'ready') return <Link className="min-h-11 inline-flex items-center text-v2-muted" to="/settings?section=workspaces" onClick={onNavigate}>{t('workspaces')}</Link>
  return <div className="min-w-0 flex items-center gap-2">
    <label className="sr-only" htmlFor={id}>{t('workspace')}</label>
    <select id={id} className="min-h-11 w-full min-w-0 rounded-xl border border-v2-control bg-v2-surface px-3 text-sm text-v2-ink" value={workspace.activeWorkspace} disabled={busy} onChange={async event => {
      const value = event.target.value
      if (value === 'manage') {
        navigate('/settings?section=workspaces')
        onNavigate?.()
        return
      }
      setBusy(true)
      setError(false)
      try {
        const data = await workspace.update({ activeWorkspace: value })
        navigate(workspaceHome(data.activeWorkspace))
        onNavigate?.()
      } catch {
        setError(true)
      } finally {
        setBusy(false)
      }
    }}>{workspace.workspaces.map(value => <option key={value} value={value}>{t(value)}</option>)}<option value="manage">{t('workspaces')}</option></select>
    {error && <span role="alert" className="max-w-40 text-xs text-rose-700 dark:text-rose-300">{t('failed')}</span>}
  </div>
}

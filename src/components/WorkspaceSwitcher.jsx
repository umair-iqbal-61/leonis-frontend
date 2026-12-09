import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../hooks/useWorkspace'
import { useLanguage } from '../hooks/useLanguage'
import WorkspaceIcon from './WorkspaceIcon'
import { workspaceText, workspaceHome } from '../lib/workspace'
export default function WorkspaceSwitcher({ onNavigate }) {
  const workspace = useWorkspace(), { language } = useLanguage(), navigate = useNavigate()
  const t = key => workspaceText(language, key)
  const id = useId()
  const [busy, setBusy] = useState(false), [error, setError] = useState(false)
  if (workspace.status !== 'ready') return <Link className="min-h-11 inline-flex items-center text-v2-muted" to="/settings?section=workspaces" onClick={onNavigate}>{t('workspaces')}</Link>
  return <div className="grid min-w-0 gap-1 px-1">
    <label className="px-2 text-xs font-medium text-v2-muted" htmlFor={id}>{t('workspace')}</label>
    <div className="relative">
    <WorkspaceIcon name={workspace.activeWorkspace === 'LIVESTOCK' ? 'cattle' : 'pets'} className="pointer-events-none absolute start-3 top-3 size-5 text-v2-accent" />
    <WorkspaceIcon name="chevron" className="pointer-events-none absolute end-3 top-3.5 size-4 text-v2-accent" />
    <select id={id} className="min-h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-xl border border-v2-control bg-v2-muted-surface ps-10 pe-8 text-sm font-semibold text-v2-ink" value={workspace.activeWorkspace} disabled={busy} onChange={async event => {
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
    </div>
    {error && <span role="alert" className="v2-feedback text-xs">{t('failed')}</span>}
  </div>
}

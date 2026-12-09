import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import { CareHeading, CareState } from '../../components/tracking/CareView'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { barnText, barnError, barnInput, barnButton, barnPrimary } from '../../lib/barn'
import BarnCattle from './BarnCattle'
import BarnLedger from './BarnLedger'
import BarnReport from './BarnReport'
function Settings({ barn, refresh }) {
  const { language } = useLanguage(), t = key => barnText(language, key)
  const [form, setForm] = useState({ name: barn.name, location: barn.location ?? '', notes: barn.notes ?? '', archived: barn.archived }), [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false)
  return <form className="v2-panel grid max-w-180 gap-5" onSubmit={async event => {
    event.preventDefault(); if (busy) return; setBusy(true); setError(''); setSaved(false)
    try { const { data } = await apiFetch(`/barns/${barn.id}`, { method: 'PATCH', body: JSON.stringify({ ...form, expectedVersion: barn.version }) }); refresh(data); setSaved(true) }
    catch (error) { setError(barnError(error)) } finally { setBusy(false) }
  }}><CareHeading icon="settings" title={t('settings')} />
    {['name', 'location'].map(field => <label key={field} className="grid gap-2 text-sm">{t(field)}<input className={barnInput} required={field === 'name'} maxLength={field === 'name' ? 100 : 150} disabled={busy} value={form[field]} onChange={event => { setForm(current => ({ ...current, [field]: event.target.value })); setSaved(false) }} /></label>)}
    <label className="grid gap-2 text-sm">{t('notes')}<textarea className={`${barnInput} min-h-24`} maxLength={2000} disabled={busy} value={form.notes} onChange={event => { setForm(current => ({ ...current, notes: event.target.value })); setSaved(false) }} /></label>
    <label className="flex items-start gap-3 text-sm"><input className="h-5 w-5 shrink-0 accent-v2-primary" type="checkbox" disabled={busy} checked={form.archived} onChange={event => { setForm(current => ({ ...current, archived: event.target.checked })); setSaved(false) }} />{t('archive')}</label><p className="text-sm text-muted leading-relaxed">{t('archiveHint')}</p>
    {error && <p role="alert" className="v2-feedback">{t(error)}</p>}{saved && <p role="status" className="text-accent">{t('saved')}</p>}<div><button className={barnPrimary} disabled={busy}>{t(busy ? 'saving' : 'save')}</button></div>
  </form>
}
export default function BarnDetail() {
  const { id } = useParams()
  return <Barn key={id} id={id} />
}

function Barn({ id }) {
  const { language } = useLanguage(), t = key => barnText(language, key)
  const [data, setData] = useState(null), [error, setError] = useState(''), [revision, setRevision] = useState(0), [view, setView] = useState('report')
  const refresh = updated => {
    if (updated?.id === Number(id)) setData(current => current ? { ...current, barn: { ...current.barn, ...updated } } : current)
    setRevision(value => value + 1)
  }
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([apiFetch(`/barns/${id}`, { signal: controller.signal }), apiFetch('/barns/animals', { signal: controller.signal })]).then(([barn, animals]) => { if (!controller.signal.aborted) { setData({ barn: barn.data, animals: animals.data }); setError('') } }).catch(error => { if (!controller.signal.aborted) setError(barnError(error)) })
    return () => controller.abort()
  }, [id, revision])
  if (error) return <div><CareState kind="error">{t(error)}</CareState><button className={`${barnButton} mt-4`} onClick={refresh}>{t('retry')}</button></div>
  if (data?.barn.id !== Number(id)) return <CareState kind="loading">{t('loading')}</CareState>
  const { barn, animals } = data
  const views = { report: 'chart', cattle: 'cattle', ledger: 'records', history: 'clock', settings: 'settings' }
  return <article className="mx-auto min-w-0 max-w-300">
    <Link to="/barns" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-v2-accent hover:underline">
      <WorkspaceIcon name="arrow" className="size-4 rotate-180 rtl:rotate-0" />{t('back')}
    </Link>
    <header className="v2-panel">
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-v2-honey text-v2-accent"><WorkspaceIcon name="barn" /></span>
        <div className="min-w-0 flex-1">
          <h1 className="v2-title wrap-anywhere"><bdi>{barn.name}</bdi></h1>
          {barn.location && <p className="mt-1 text-sm text-v2-muted wrap-anywhere"><bdi>{barn.location}</bdi></p>}
        </div>
        <span className="rounded-lg bg-v2-muted-surface px-3 py-1.5 text-sm text-v2-ink">{t(barn.archived ? 'archived' : 'active')}</span>
      </div>
      {barn.notes && <p className="mt-4 whitespace-pre-wrap text-sm text-v2-muted wrap-anywhere">{barn.notes}</p>}
      {barn.archived && <p className="mt-4 border-t border-v2-line pt-3 text-sm text-v2-accent">{t('archivedHint')}</p>}
    </header>
    <div className="my-5 border-b border-v2-line pb-4 sm:my-7">
      <label className="grid gap-2 text-sm md:hidden">{t('barns')}
        <select className={barnInput} value={view} onChange={event => setView(event.target.value)}>
          {Object.keys(views).map(value => <option key={value} value={value}>{t(value)}</option>)}
        </select>
      </label>
      <nav className="hidden flex-wrap gap-2 md:flex" aria-label={t('barns')}>
        {Object.entries(views).map(([value, icon]) => <button key={value} type="button" className={value === view ? barnPrimary : barnButton} aria-pressed={value === view} onClick={() => setView(value)}>
          <WorkspaceIcon name={icon} className="size-4" />{t(value)}
        </button>)}
      </nav>
    </div>
    {view === 'report' && <BarnReport key={barn.id} barn={barn} revision={revision} />}
    {view === 'cattle' && <BarnCattle key={`cattle-${barn.id}`} barn={barn} animals={animals} refresh={refresh} />}
    {view === 'history' && <BarnCattle key={`history-${barn.id}`} barn={barn} animals={animals} refresh={refresh} history />}
    {view === 'ledger' && <BarnLedger key={barn.id} barn={barn} refresh={refresh} revision={revision} />}
    {view === 'settings' && <Settings key={barn.id} barn={barn} refresh={refresh} />}
  </article>
}

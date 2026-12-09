import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import { CareHeading, CareState } from '../../components/tracking/CareView'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { barnText, barnError, barnInput, barnButton, barnPrimary } from '../../lib/barn'
export default function BarnList() {
  const { language } = useLanguage(), navigate = useNavigate(), t = key => barnText(language, key)
  const [items, setItems] = useState(null), [form, setForm] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [retry, setRetry] = useState(0)
  const request = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/barns', { signal: controller.signal }).then(({ data }) => { if (!controller.signal.aborted) { setItems(data); setError('') } }).catch(error => { if (!controller.signal.aborted) setError(barnError(error)) })
    return () => controller.abort()
  }, [retry])
  return <section className="mx-auto grid max-w-300 gap-5 sm:gap-7">
    <CareHeading as="h1" icon="barn" title={t('barns')} description={t('intro')}>
      <button className={barnPrimary} disabled={busy || !!form} onClick={() => { setForm({ name: '', location: '', notes: '' }); request.current = crypto.randomUUID() }}>
        <WorkspaceIcon name="plus" className="size-4" />{t('newBarn')}
      </button>
    </CareHeading>
    {error && <div role="alert" className="space-y-3"><CareState kind="error">{t(error)}</CareState><button className={`${barnButton} mt-3`} onClick={() => setRetry(value => value + 1)}>{t('retry')}</button></div>}
    {form && <form className="v2-panel grid max-w-180 gap-5" onSubmit={async event => {
      event.preventDefault(); if (busy) return; setBusy(true); setError('')
      try { const { data } = await apiFetch('/barns', { method: 'POST', body: JSON.stringify({ ...form, requestId: request.current }) }); navigate(`/barns/${data.id}`) }
      catch (error) { setError(barnError(error)) } finally { setBusy(false) }
    }}>
      {['name', 'location'].map(field => <label className="grid gap-2 text-sm" key={field}>{t(field)}<input className={barnInput} required={field === 'name'} maxLength={field === 'name' ? 100 : 150} value={form[field]} disabled={busy} onChange={event => setForm(current => ({ ...current, [field]: event.target.value }))} /></label>)}
      <label className="grid gap-2 text-sm">{t('notes')}<textarea className={`${barnInput} min-h-24`} maxLength={2000} value={form.notes} disabled={busy} onChange={event => setForm(current => ({ ...current, notes: event.target.value }))} /></label>
      <div className="flex flex-wrap gap-3"><button className={barnPrimary} disabled={busy}>{t(busy ? 'saving' : 'create')}</button><button type="button" className={barnButton} disabled={busy} onClick={() => setForm(null)}>{t('cancel')}</button></div>
    </form>}
    {!items ? !error && <CareState kind="loading">{t('loading')}</CareState>
      : !items.length ? <CareState icon="barn">{t('empty')}</CareState>
      : <ul className="v2-panel divide-y divide-v2-line">
        {items.map(item => <li key={item.id}>
          <Link className="group flex min-w-0 items-start gap-3 rounded-xl px-2 py-4 hover:bg-v2-muted-surface sm:gap-4 sm:px-3" to={`/barns/${item.id}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-v2-honey text-v2-accent"><WorkspaceIcon name="barn" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="v2-heading text-xl wrap-anywhere group-hover:text-v2-accent"><bdi>{item.name}</bdi></h2>
                <span className="rounded-lg bg-v2-muted-surface px-2 py-1 text-xs text-v2-muted">{t(item.archived ? 'archived' : 'active')}</span>
              </div>
              {item.location && <p className="mt-1 text-sm text-v2-muted wrap-anywhere"><bdi>{item.location}</bdi></p>}
              <p className="mt-2 text-sm text-v2-muted">{t('cattle')}: <bdi>{item._count.memberships}</bdi> · {barnText(language, 'records', { count: item._count.entries })}</p>
            </div>
            <WorkspaceIcon name="arrow" className="mt-2 size-4 shrink-0 text-v2-accent rtl:rotate-180" />
          </Link>
        </li>)}
      </ul>}
  </section>
}

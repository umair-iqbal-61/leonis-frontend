import { CareHeading, CareState } from './CareView'
import { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'
import { recordText } from '../../lib/recordLanguage'

const kinds = ['MILK_YIELD', 'BREEDING', 'CALVING']
const empty = { kind: 'MILK_YIELD', recordedOn: '', liters: '', notes: '', session: '' }
const fieldClass = 'v2-field'

export default function DairyRecords({ petId, language }) {
  const [records, setRecords] = useState(null)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const url = `/pets/${petId}/dairy`
  const t = key => recordText(language, key)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(url, { signal: controller.signal })
      .then(({ data }) => setRecords(data))
      .catch(() => { if (!controller.signal.aborted) setError(true) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [url])

  function reset() {
    setForm(empty)
    setEditing(null)
  }

  async function write(id, method) {
    setBusy(true)
    setError(false)
    try {
      const options = { method }
      if (method !== 'DELETE') options.body = JSON.stringify(form)
      await apiFetch(id ? `${url}/${id}` : url, options)
      if (method !== 'DELETE' || id === editing) reset()
      const { data } = await apiFetch(url)
      setRecords(data)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  function field(key, value) {
    setForm(old => ({ ...old, [key]: value }))
  }

  return (
    <section className="v2-care">
      <CareHeading icon="records" title={t('dairy')} />
      {error && <p role="alert" className="v2-feedback">{t('error')}</p>}
      <form className="v2-editor sm:grid-cols-2" aria-busy={busy} onSubmit={event => {
        event.preventDefault()
        write(editing, editing ? 'PUT' : 'POST')
      }}>
        <label className="text-sm">{t('type')}
          <select className={fieldClass} value={form.kind} onChange={event => field('kind', event.target.value)}>
            {kinds.map(kind => <option key={kind} value={kind}>{t(kind)}</option>)}
          </select>
        </label>
        <label className="text-sm">{t('date')}
          <input type="date" required className={fieldClass} value={form.recordedOn} onChange={event => field('recordedOn', event.target.value)} />
        </label>
        {form.kind === 'MILK_YIELD' && <label className="text-sm">{t('liters')}
          <input type="number" step="0.0001" className={fieldClass} value={form.liters} onChange={event => field('liters', event.target.value)} />
        </label>}
        {form.kind === 'MILK_YIELD' && <label className="text-sm">{t('session')}
          <select className={fieldClass} value={form.session} onChange={event => field('session', event.target.value)}>
            {['', 'MORNING', 'AFTERNOON', 'EVENING'].map(session => (
              <option key={session} value={session}>{t(session || 'unknownSession')}</option>
            ))}
          </select>
        </label>}
        <label className="text-sm sm:col-span-2">{t('notes')}
          <textarea className={fieldClass} maxLength={2000} value={form.notes} onChange={event => field('notes', event.target.value)} />
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <button disabled={busy || loading} className="v2-primary text-sm">{t(editing ? 'save' : 'add')}</button>
          {editing && <button type="button" onClick={reset} className="v2-action text-sm">{t('cancel')}</button>}
        </div>
      </form>
      {loading && <CareState kind="loading">{t('load')}</CareState>}
      {records?.length === 0 && <CareState>{t('noDairy')}</CareState>}
      {records?.length > 0 && <ul className="divide-y divide-v2-line">
        {records.map(item => (
          <li key={item.id} className="v2-row">
            <div className="min-w-0">
              <p>{t(item.kind)} <bdi>#{item.id} · {item.recordedOn.slice(0, 10)}{item.liters != null && ` · ${item.liters} L`}</bdi></p>
              {item.kind === 'MILK_YIELD' && <p>{t('session')} · {t(item.session || 'unknownSession')}</p>}
              {item.notes && <p className="wrap-anywhere">{item.notes}</p>}
            </div>
            <div className="flex gap-3">
              <button type="button" disabled={busy} className="v2-action text-sm" onClick={() => {
                setEditing(item.id)
                setForm({ kind: item.kind, recordedOn: item.recordedOn.slice(0, 10), liters: item.liters ?? '', session: item.session ?? '', notes: item.notes ?? '' })
              }}>{t('edit')}</button>
              <button type="button" disabled={busy} className="v2-delete text-sm" onClick={() => {
                if (window.confirm(t('confirm'))) write(item.id, 'DELETE')
              }}>{t('remove')}</button>
            </div>
          </li>
        ))}
      </ul>}
    </section>
  )
}

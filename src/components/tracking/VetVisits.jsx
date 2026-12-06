import WorkspaceIcon from '../WorkspaceIcon'
import { CareHeading, CareState } from './CareView'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'

const visitFields = visit => ({
  reason: visit?.reason ?? '',
  vetName: visit?.vetName ?? '',
  visitDate: visit?.visitDate?.slice(0, 10) ?? '',
  nextVisit: visit?.nextVisit?.slice(0, 10) ?? '',
  notes: visit?.notes ?? '',
})

export default function VetVisits({ petId }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [visits, setVisits] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [form, setForm] = useState(() => visitFields())
  const [adding, setAdding] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const firstField = useRef(null)

  const fetchVisits = async () => {
    try {
      const { data } = await apiFetch(`/pets/${petId}/vetvisits`, { method: "GET" })

      setVisits(data || [])
      setLoading(false)
    } catch (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    apiFetch(`/pets/${petId}/vetvisits`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setVisits(data || [])
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(error.message)
          setLoadFailed(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [petId, attempt])

  useEffect(() => {
    if (showForm) firstField.current?.focus()
  }, [showForm, editing])

  function openForm(record = null) {
    setEditing(record)
    setForm(visitFields(record))
    setError('')
    setShowForm(true)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (adding) return
    setAdding(true)
    setError('')
    try {
      const body = { ...form }
      if (editing) {
        const previous = visitFields(editing)
        if (form.visitDate === previous.visitDate) delete body.visitDate
        if (form.nextVisit === previous.nextVisit) delete body.nextVisit
        else if (!form.nextVisit) body.nextVisit = null
      }
      const path = `/pets/${petId}/vetvisits`
      await apiFetch(editing ? `${path}/${editing.id}` : path, {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(body)
      })
      setShowForm(false)
      await fetchVisits()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id) => {
    if (adding || !window.confirm(t('confirmRecordDelete'))) return
    setAdding(true)
    setError('')
    try {
      await apiFetch(`/pets/${petId}/vetvisits/${id}`, { method: 'DELETE' })
      if (editing?.id === id) setShowForm(false)
      await fetchVisits()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const inputClass = 'v2-field'
  const labelClass = "text-sm text-v2-muted mb-1 block"
  const isUpcoming = (date) => date && new Date(date) > new Date()

  return (
    <div className="v2-care">
      <CareHeading icon="vet" title={t('Vet Visits')}>
        <button type="button" disabled={adding} onClick={() => openForm()}
          className="v2-primary text-sm">
          {t('addVisit')}
        </button>
      </CareHeading>
      {error && <p role="alert" className="v2-feedback">{error}</p>}
      {loadFailed && <button type="button" className="v2-action w-fit text-sm" onClick={() => {
        setError('')
        setLoadFailed(false)
        setLoading(true)
        setAttempt(value => value + 1)
      }}>{t('tryAgain')}</button>}

      {showForm && (
        <form onSubmit={handleSave} aria-label={t(editing ? 'editVisit' : 'addVisit')} aria-busy={adding}
          className="v2-editor">
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('reason')}
            <input ref={firstField} className={inputClass}  value={form.reason}
            onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} required />
          </label>
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('vetName')}
            <input className={inputClass}  value={form.vetName}
            onChange={e => setForm(f => ({ ...f, vetName: e.target.value }))} />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor={'visitDate-' + petId} className={labelClass}>{t('visitDate')}</label>
              <input className={inputClass} id={'visitDate-' + petId} type="date" value={form.visitDate}
                onChange={e => setForm(f => ({ ...f, visitDate: e.target.value }))} required />
            </div>
            <div>
              <label htmlFor={'nextVisit-' + petId} className={labelClass}>{t('nextVisit')}</label>
              <input className={inputClass} id={'nextVisit-' + petId} type="date" value={form.nextVisit}
                onChange={e => setForm(f => ({ ...f, nextVisit: e.target.value }))} />
            </div>
          </div>
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('notes')}
            <input className={inputClass}  value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={adding} onClick={() => setShowForm(false)}
              className="v2-action text-sm grow">
              {t('cancel')}
            </button>
            <button type="submit" disabled={adding}
              className="v2-primary text-sm grow">
              {adding ? t('saving') : t('save')}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <CareState kind="loading">{t('load')}</CareState>
      ) : visits.length === 0 ? (
        !error && <CareState icon="vet">{t('noVisits')}</CareState>
      ) : (
        <ul className="grid">
          {visits.map(visit => (
            <li key={visit.id}
              className="items-start justify-between gap-3 py-4.5 px-0 bg-transparent border-b border-v2-line [&>div]:min-w-0 [&>div]:wrap-anywhere [&_p]:min-w-0 [&_p]:wrap-anywhere block">
              <div className="flex flex-1 flex-wrap items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-v2-honey text-v2-ink"><WorkspaceIcon name="vet" className="size-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-v2-ink">{visit.reason}</p>
                  <p className="text-sm text-v2-muted mt-0.5">
                    {new Date(visit.visitDate).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })}
                    {visit.vetName && ` · ${visit.vetName}`}
                  </p>
                  {visit.nextVisit && (
                    <p className={`text-xs mt-1 font-medium ${isUpcoming(visit.nextVisit)
                      ? 'text-(--leonis-warning)'
                      : 'text-v2-muted'
                      }`}>
                      {t('nextVisit')}: {new Date(visit.nextVisit).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })}
                      {isUpcoming(visit.nextVisit) && ' ⏰'}
                    </p>
                  )}
                  {visit.notes && (
                    <p className="text-sm text-v2-muted mt-0.5">{visit.notes}</p>
                  )}
                </div>
                <div className="ms-auto flex flex-wrap justify-end gap-1">
                  <button type="button" disabled={adding} onClick={() => openForm(visit)}
                    className="v2-action text-sm">{t('edit')}</button>
                  <button type="button" disabled={adding} aria-label={t('remove')} onClick={() => handleDelete(visit.id)}
                    className="v2-delete text-sm">{t('remove')}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

import WorkspaceIcon from '../WorkspaceIcon'
import { CareHeading, CareState } from './CareView'
import { formatWeight } from '../../lib/weight'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'

export default function WeightLog({ petId, onChange, startAdding = false }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [form, setForm] = useState({ weight: '', notes: '' })
  const [adding, setAdding] = useState(false)
  const [showForm, setShowForm] = useState(startAdding)
  const firstField = useRef(null)

  useEffect(() => {
    if (showForm) firstField.current?.focus()
  }, [showForm])
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const fetchLogs = async () => {
    try {
      const { data } = await apiFetch(`/pets/${petId}/weights`, { method: "GET" })

      setLogs(data || [])
      setLoading(false)
    } catch (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    apiFetch(`/pets/${petId}/weights`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setLogs(data || [])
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

  function openForm(log) {
    setEditingId(log?.id ?? null)
    setForm({ weight: log?.weight ?? '', notes: log?.notes ?? '' })
    setError('')
    setShowForm(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (adding) return
    if (!(Number(form.weight) > 0)) { setError(t('invalidWeight')); return }
    setError('')
    setAdding(true)
    try {
      const path = `/pets/${petId}/weights`
      await apiFetch(editingId ? `${path}/${editingId}` : path, {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(form)
      })

      setShowForm(false)
      onChange()
      await fetchLogs()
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
      await apiFetch(`/pets/${petId}/weights/${id}`, {
        method: 'DELETE'
      })

      if (editingId === id) setShowForm(false)
      onChange()
      await fetchLogs()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const inputClass = 'v2-field'

  const trend = logs.length >= 2
    ? Number(logs[0].weight) > Number(logs[1].weight) ? '↑'
      : Number(logs[0].weight) < Number(logs[1].weight) ? '↓' : '→'
    : null

  return (
    <div className="v2-care">
      <CareHeading icon="scale" title={t('weightLog')}>
        {trend && <span className="text-sm text-v2-muted" aria-hidden="true">{trend}</span>}
        <button disabled={adding} onClick={() => openForm()}
          className="v2-primary text-sm">
          {t('logWeight')}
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
        <form onSubmit={handleSave} aria-label={t(editingId ? 'editWeight' : 'logWeight')} aria-busy={adding}
          className="v2-editor">
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('weightKg')}
            <input ref={firstField} className={inputClass} type="number" step="any" min="0"
            value={form.weight}
            onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} required />
          </label>
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('notes')}
            <input className={inputClass}
            value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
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
      ) : logs.length === 0 ? (
        !error && <CareState icon="scale">{t('noWeights')}</CareState>
      ) : (
        <ul className="grid">
          {logs.map(log => (
            <li key={log.id}
              className="v2-row">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-v2-lavender text-v2-lavender-ink"><WorkspaceIcon name="scale" /></span>
              <div className="min-w-0 grow">
                <p className="text-sm font-semibold text-v2-ink"><bdi>{formatWeight(log.weight, language)} {t('kg')}</bdi></p>
                <p className="text-sm text-v2-muted">
                  {new Date(log.createdAt).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })}
                </p>
                {log.notes && <p className="text-sm text-v2-muted mt-0.5">{log.notes}</p>}
              </div>
              <div className="flex flex-wrap justify-end gap-1">
              <button type="button" disabled={adding} onClick={() => openForm(log)} className="v2-action text-sm">{t('edit')}</button>
              <button type="button" disabled={adding} aria-label={t('remove')} onClick={() => handleDelete(log.id)}
                className="v2-delete text-sm">{t('remove')}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

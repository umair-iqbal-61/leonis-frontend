import WorkspaceIcon from '../WorkspaceIcon'
import { CareHeading, CareState } from './CareView'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'

const mealFields = meal => ({ name: meal?.name ?? '', amount: meal?.amount ?? '', notes: meal?.notes ?? '' })

export default function MealLog({ petId, startAdding = false }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [form, setForm] = useState(() => mealFields())
  const [adding, setAdding] = useState(false)
  const [showForm, setShowForm] = useState(startAdding)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const firstField = useRef(null)

  const fetchMeals = async () => {
    try {
      const { data } = await apiFetch(`/pets/${petId}/meals`, {
        method: "GET"
      })
      setMeals(data || [])
      setLoading(false)
    } catch (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    apiFetch(`/pets/${petId}/meals`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setMeals(data || [])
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
    setForm(mealFields(record))
    setError('')
    setShowForm(true)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (adding) return
    setAdding(true)
    setError('')
    try {
      const body = form
      const path = `/pets/${petId}/meals`
      await apiFetch(editing ? `${path}/${editing.id}` : path, {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(body)
      })
      setShowForm(false)
      await fetchMeals()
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
      await apiFetch(`/pets/${petId}/meals/${id}`, { method: 'DELETE' })
      if (editing?.id === id) setShowForm(false)
      await fetchMeals()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const inputClass = 'v2-field'

  return (
    <div className="v2-care">
      <CareHeading icon="meal" title={t('mealLog')}>
        <button type="button" disabled={adding} onClick={() => openForm()}
          className="v2-primary text-sm">
          {t('addMeal')}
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
        <form onSubmit={handleSave} aria-label={t(editing ? 'editMeal' : 'addMeal')} aria-busy={adding}
          className="v2-editor">
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('foodName')}
            <input ref={firstField} className={inputClass}
            value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </label>
          <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('amount')}
            <input className={inputClass}
            value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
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
      ) : meals.length === 0 ? (
        !error && <CareState icon="meal">{t('noMeals')}</CareState>
      ) : (
        <ul className="grid">
              {meals.map(log => (
            <li key={log.id}
              className="v2-row">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-v2-honey text-v2-ink"><WorkspaceIcon name="meal" className="size-5" /></span>
              <div className="min-w-0 grow">
                <p className="text-sm font-semibold text-v2-ink">{log.name}</p>
                <p className="text-sm text-v2-muted">
                  {log.amount && `${log.amount} · `}
                  {new Date(log.createdAt).toLocaleString(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                {log.notes && <p className="text-sm text-v2-muted mt-0.5">{log.notes}</p>}
              </div>
              <div className="ms-auto flex flex-wrap justify-end gap-1">
                <button type="button" disabled={adding} onClick={() => openForm(log)}
                  className="v2-action text-sm">{t('edit')}</button>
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

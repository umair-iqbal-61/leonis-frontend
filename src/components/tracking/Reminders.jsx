import WorkspaceIcon from '../WorkspaceIcon'
import { CareHeading, CareState } from './CareView'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { useEffect, useId, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'

const TYPES = ['feeding', 'medication', 'vet', 'grooming', 'other']
const ALL_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const emptyReminder = { title: '', type: 'feeding', remindAt: '08:00', days: ['daily'], isActive: true }

function localReminderTime(value) {
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export default function Reminders({ petId }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const allAnimals = petId == null
  const path = allAnimals ? '/reminders?includeInactive=true' : `/pets/${petId}/reminders`
  const Heading = allAnimals ? 'h1' : 'h2'
  const fieldId = useId()
  const [reminders, setReminders] = useState([])
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [adding, setAdding] = useState(false)
  const notifStatus = window.Notification?.permission
  const [form, setForm] = useState(emptyReminder)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const firstField = useRef(null)

  const fetchReminders = async () => {
    const { data } = await apiFetch(path)
    setReminders(data)
  }

  useEffect(() => {
    const controller = new AbortController()

    const options = { signal: controller.signal }
    Promise.all([
      apiFetch(path, options),
      allAnimals ? apiFetch('/pets', options) : null,
    ])
      .then(([result, animalList]) => {
        if (controller.signal.aborted) return
        setReminders(result.data)
        setAnimals(animalList?.data ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [allAnimals, attempt, path])

  useEffect(() => {
    if (showForm) firstField.current?.focus()
  }, [showForm, editing])

  function openForm(reminder = null) {
    const time = reminder ? localReminderTime(reminder.remindAt) : emptyReminder.remindAt
    setEditing(reminder)
    setForm(reminder
      ? { title: reminder.title, type: reminder.type, remindAt: time, days: reminder.days, isActive: reminder.isActive }
      : { ...emptyReminder, animalId: animals.length === 1 ? String(animals[0].id) : '' })
    setError('')
    setShowForm(true)
  }

  const toggleDay = (day) => {
    if (day === 'daily') { setForm(f => ({ ...f, days: ['daily'] })); return }
    setForm(f => {
      const days = f.days.filter(d => d !== 'daily')
      return {
        ...f,
        days: days.includes(day) ? days.filter(d => d !== day) : [...days, day]
      }
    })
  }

  const toUTCTimeString = (localTimeStr, storedTime) => {
    const [hours, minutes] = localTimeStr.split(':').map(Number)

    const d = storedTime ? new Date(storedTime) : new Date()
    d.setHours(hours, minutes, 0, 0)

    const utcHours = String(d.getUTCHours()).padStart(2, '0')
    const utcMinutes = String(d.getUTCMinutes()).padStart(2, '0')

    return `${utcHours}:${utcMinutes}`
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (adding) return
    if (form.days.length === 0) {
      setError(t('pickDay'))
      return
    }
    setAdding(true)
    setError('')
    try {
      const { remindAt, isActive, animalId, ...fields } = form
      const animalPath = `/pets/${petId ?? editing?.petId ?? animalId}/reminders`
      const body = { ...fields }
      if (fields.title === editing?.title) delete body.title
      if (fields.type === editing?.type) delete body.type
      if (!editing || remindAt !== localReminderTime(editing.remindAt)) body.remindAt = toUTCTimeString(remindAt, editing?.remindAt)
      if (!editing) body.isActive = isActive
      await apiFetch(editing ? `${animalPath}/${editing.id}` : animalPath, {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(body)
      })
      setShowForm(false)
      await fetchReminders()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const toggleActive = async (reminder) => {
    if (adding) return
    setAdding(true)
    setError('')
    try {
      await apiFetch(`/pets/${petId ?? reminder.petId}/reminders/${reminder.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !reminder.isActive })
      })
      await fetchReminders()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (reminder) => {
    if (adding || !window.confirm(t('confirmRecordDelete'))) return
    setAdding(true)
    setError('')
    try {
      await apiFetch(`/pets/${petId ?? reminder.petId}/reminders/${reminder.id}`, { method: 'DELETE' })
      if (editing?.id === reminder.id) setShowForm(false)
      await fetchReminders()
    } catch (error) {
      setError(error.message)
    } finally {
      setAdding(false)
    }
  }

  const inputClass = 'v2-field'

  return (
    <div className="v2-care">
      <CareHeading as={Heading} icon="reminders" title={t('Reminders')} description={t(allAnimals ? 'remindersAllIntro' : 'remindersPetIntro')}>
        <button type="button" disabled={adding || loading || loadFailed || (allAnimals && !animals.length)} onClick={() => openForm()}
          className="v2-primary text-sm">
          {t('addReminder')}
        </button>
      </CareHeading>
      {error && <p role="alert" className="v2-feedback">{error}</p>}

      {notifStatus === 'default' && <Link to="/settings?section=preferences"
        className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-v2-accent hover:underline">
        {t('enableNotifications')}
      </Link>}

      {/* Reminder form */}
      {
        showForm && (
          <form onSubmit={handleSave} aria-label={t(editing ? 'editReminder' : 'addReminder')} aria-busy={adding}
            className="v2-editor">
            {allAnimals && (editing
              ? <p className="text-sm text-v2-muted"><bdi>{editing.pet.name}</bdi></p>
              : <label htmlFor={`${fieldId}-animal`}>{t('reminderAnimal')}
                <select id={`${fieldId}-animal`} className={inputClass} value={form.animalId} required
                  onChange={event => setForm(current => ({ ...current, animalId: event.target.value }))}>
                  <option value="" disabled>{t('chooseReminderAnimal')}</option>
                  {animals.map(animal => <option key={animal.id} value={animal.id}>{animal.name} · {t(animal.species)}</option>)}
                </select>
              </label>)}
            <label className="grid gap-2 min-w-0 text-[14px] font-medium">{t('reminderTitle')}
              <input ref={firstField} className={inputClass} value={form.title} maxLength={100}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor={`${fieldId}-type`} className="text-xs text-v2-muted mb-1 block">{t('type')}</label>
                <select id={`${fieldId}-type`} className={inputClass} value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {editing && !TYPES.includes(editing.type) && <option value={editing.type}>{t('other')}</option>}
                  {TYPES.map(type => (
                    <option key={type} value={type}>{t(type)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${fieldId}-time`} className="text-xs text-v2-muted mb-1 block">{t('time')}</label>
                <input className={inputClass} id={`${fieldId}-time`} type="time" value={form.remindAt}
                  onChange={e => setForm(f => ({ ...f, remindAt: e.target.value }))} required />
              </div>
            </div>

            {/* Day picker */}
            <fieldset disabled={adding}>
              <legend className="mb-2 text-sm font-medium text-v2-muted">{t('repeat')}</legend>
              <div className="flex gap-1.5 flex-wrap">
                <button type="button" aria-pressed={form.days.includes('daily')} onClick={() => toggleDay('daily')}
                  className="v2-action min-w-0 px-3 text-xs aria-pressed:border-v2-accent aria-pressed:bg-v2-selected aria-pressed:text-v2-selected-ink">
                  {t('daily')}
                </button>
                {ALL_DAYS.map(day => (
                  <button key={day} type="button" aria-pressed={form.days.includes(day) && !form.days.includes('daily')} onClick={() => toggleDay(day)}
                    className="v2-action min-w-0 px-3 text-xs aria-pressed:border-v2-accent aria-pressed:bg-v2-selected aria-pressed:text-v2-selected-ink">
                    {t(day)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" disabled={adding} onClick={() => setShowForm(false)}
                className="v2-action text-sm grow">
                {t('cancel')}
              </button>
              <button type="submit" disabled={adding}
                className="v2-primary text-sm grow">
                {adding ? t('saving') : t(editing ? 'save' : 'saveReminder')}
              </button>
            </div>
          </form>
        )
      }

      {/* Reminder list */}
      {
        loading ? (
          <CareState kind="loading">{t('load')}</CareState>
        ) : loadFailed ? (
          <div className="space-y-2">
            <CareState kind="error">{t('error')}</CareState>
            <button type="button" className="text-sm font-semibold text-v2-accent hover:underline" onClick={() => {
              setLoadFailed(false)
              setLoading(true)
              setAttempt(current => current + 1)
            }}>{t('tryAgain')}</button>
          </div>
        ) : reminders.length === 0 ? (
          <CareState icon="reminders">{t(allAnimals && !animals.length ? 'noReminderAnimals' : 'noReminders')}</CareState>
        ) : (
          <ul className="grid gap-0" aria-label={t('Reminders')}>
            {reminders.map(r => (
              <li key={r.id}
                className="v2-row">
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${r.isActive ? 'bg-v2-honey text-v2-ink' : 'bg-v2-muted-surface text-v2-muted'}`}>
                    <WorkspaceIcon name={r.type === 'feeding' ? 'meal' : r.type === 'vet' ? 'vet' : 'reminders'} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3">
                      <p className="font-semibold text-v2-ink wrap-anywhere">{r.title}</p>
                      {allAnimals && <Link className="inline-flex min-h-11 items-center text-sm text-v2-accent hover:underline" to={`/pets/${r.petId}`}>
                        <bdi>{r.pet.name}</bdi>
                      </Link>}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-v2-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <WorkspaceIcon name="clock" className="size-4 shrink-0" />
                        <bdi>{new Date(r.remindAt).toLocaleTimeString(language === 'ur' ? 'ur-PK' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}</bdi>
                      </span>
                      <span className="rounded-md bg-v2-muted-surface px-2 py-0.5">
                        {r.days.includes('daily') ? t('everyDay') : r.days.map(d => t(d)).join(', ')}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="ms-auto flex flex-wrap items-center justify-end gap-1">
                  <button type="button" disabled={adding} onClick={() => openForm(r)}
                    className="v2-action text-sm">{t('edit')}</button>
                  {/* Toggle */}
                  <button type="button" aria-disabled={adding} data-reminder-switch role="switch" aria-checked={r.isActive} aria-label={`${t('toggleReminder')}: ${r.title}`}
                    onClick={() => toggleActive(r)} className="v2-reminder-switch">
                    <span aria-hidden="true" />
                  </button>
                  <button type="button" disabled={adding} aria-label={t('remove')} onClick={() => handleDelete(r)}
                    className="v2-delete text-sm">{t('remove')}</button>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </div >
  )
}

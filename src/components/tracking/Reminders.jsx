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
  const Heading = allAnimals ? 'h1' : 'h3'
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

  const inputClass = 'block w-full min-w-0 min-h-12 py-[11px] px-[13px] text-ink bg-canvas border border-line rounded-xl [font-family:inherit] text-[16px] font-normal leading-[1.5]'

  return (
    <div className="min-w-0 [&_button]:min-w-11 [&_button]:min-h-11 [&_:is(input,select,textarea)]:max-w-full [&_.flex]:min-w-0">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 [&_h3]:text-ink [&_h3]:text-[17px] [&_h3]:font-semibold
              [&_[role='alert']]:[flex-basis:100%] max-md:[&_h3]:text-[16px]">
        <Heading className={allAnimals ? 'text-3xl font-semibold md:text-4xl' : 'font-semibold text-ink'}>{t('Reminders')}</Heading>
        <button type="button" disabled={adding || loading || loadFailed || (allAnimals && !animals.length)} onClick={() => openForm()}
          className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] bg-action text-white border border-action shadow-[0_4px_10px_#6d28d91a]
              dark:bg-action-dark dark:border-action-dark hover:bg-[#5b21b6] hover:-translate-y-px disabled:opacity-[0.6]
              disabled:cursor-wait disabled:transform-none">
          {t('addReminder')}
        </button>
        {error && <p role="alert" className="border-s-[3px] border-[#be123c] py-3 px-4 mb-6 text-[#a52940] bg-[#fff1f2] rounded-lg wrap-anywhere dark:bg-[#411b29] dark:text-[#fecdd3]">{error}</p>}
      </div>

      {notifStatus === 'default' && <Link to="/settings?section=preferences"
        className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">
        {t('enableNotifications')}
      </Link>}

      {/* Reminder form */}
      {
        showForm && (
          <form onSubmit={handleSave} aria-label={t(editing ? 'editReminder' : 'addReminder')} aria-busy={adding}
            className="grid gap-5 text-ink [&>label]:grid [&>label]:gap-2 [&>label]:min-w-0 [&>label]:text-[14px]
              [&>label]:font-medium [&_:is(input:not([type='checkbox']),select,textarea)]:block
              [&_:is(input:not([type='checkbox']),select,textarea)]:w-full
              [&_:is(input:not([type='checkbox']),select,textarea)]:min-w-0
              [&_:is(input:not([type='checkbox']),select,textarea)]:min-h-12
              [&_:is(input:not([type='checkbox']),select,textarea)]:py-[11px]
              [&_:is(input:not([type='checkbox']),select,textarea)]:px-[13px]
              [&_:is(input:not([type='checkbox']),select,textarea)]:text-ink
              [&_:is(input:not([type='checkbox']),select,textarea)]:bg-canvas
              [&_:is(input:not([type='checkbox']),select,textarea)]:border
              [&_:is(input:not([type='checkbox']),select,textarea)]:border-line
              [&_:is(input:not([type='checkbox']),select,textarea)]:rounded-xl
              [&_:is(input:not([type='checkbox']),select,textarea)]:[font-family:inherit]
              [&_:is(input:not([type='checkbox']),select,textarea)]:text-[16px]
              [&_:is(input:not([type='checkbox']),select,textarea)]:font-normal
              [&_:is(input:not([type='checkbox']),select,textarea)]:leading-[1.5] [&_textarea]:resize-y [&_textarea]:min-h-26
              mb-6 p-5 border border-line rounded-2xl max-md:py-4 max-md:px-3">
            {allAnimals && (editing
              ? <p className="text-sm text-muted"><bdi>{editing.pet.name}</bdi></p>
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
                <label htmlFor={`${fieldId}-type`} className="text-xs text-muted mb-1 block">{t('type')}</label>
                <select id={`${fieldId}-type`} className={inputClass} value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {editing && !TYPES.includes(editing.type) && <option value={editing.type}>{t('other')}</option>}
                  {TYPES.map(type => (
                    <option key={type} value={type}>{t(type)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${fieldId}-time`} className="text-xs text-muted mb-1 block">{t('time')}</label>
                <input className={inputClass} id={`${fieldId}-time`} type="time" value={form.remindAt}
                  onChange={e => setForm(f => ({ ...f, remindAt: e.target.value }))} required />
              </div>
            </div>

            {/* Day picker */}
            <div>
              <label className="text-xs text-muted mb-2 block">{t('repeat')}</label>
              <div className="flex gap-1.5 flex-wrap">
                <button type="button" aria-pressed={form.days.includes('daily')} onClick={() => toggleDay('daily')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${form.days.includes('daily')
                    ? 'bg-violet-600 text-white'
                    : 'bg-surface border border-line text-muted'
                    }`}>
                  {t('daily')}
                </button>
                {ALL_DAYS.map(day => (
                  <button key={day} type="button" aria-pressed={form.days.includes(day) && !form.days.includes('daily')} onClick={() => toggleDay(day)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${form.days.includes(day) && !form.days.includes('daily')
                      ? 'bg-violet-600 text-white'
                      : 'bg-surface border border-line text-muted'
                      }`}>
                    {t(day)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" disabled={adding} onClick={() => setShowForm(false)}
                className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] text-ink disabled:opacity-[0.55] disabled:cursor-wait
              hover:bg-surface hover:shadow-[inset_0_1px_0_#ffffff55,0_5px_14px_#27233512] flex-1 glass">
                {t('cancel')}
              </button>
              <button type="submit" disabled={adding}
                className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] bg-action text-white border border-action shadow-[0_4px_10px_#6d28d91a]
              dark:bg-action-dark dark:border-action-dark hover:bg-[#5b21b6] hover:-translate-y-px disabled:opacity-[0.6]
              disabled:cursor-wait disabled:transform-none flex-1">
                {adding ? t('saving') : t(editing ? 'save' : 'saveReminder')}
              </button>
            </div>
          </form>
        )
      }

      {/* Reminder list */}
      {
        loading ? (
          <p role="status" className="text-sm text-muted">{t('load')}</p>
        ) : loadFailed ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-muted">{t('error')}</p>
            <button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={() => {
              setLoadFailed(false)
              setLoading(true)
              setAttempt(current => current + 1)
            }}>{t('tryAgain')}</button>
          </div>
        ) : reminders.length === 0 ? (
          <p className="text-sm text-muted text-center py-6">{t(allAnimals && !animals.length ? 'noReminderAnimals' : 'noReminders')}</p>
        ) : (
          <ul className="grid gap-0" aria-label={t('Reminders')}>
            {reminders.map(r => (
              <li key={r.id}
                className={`flex flex-wrap items-start justify-between gap-3 py-4.5 px-0 bg-transparent border-b border-line [&>div]:min-w-0 [&>div]:wrap-anywhere [&_p]:min-w-0 [&_p]:wrap-anywhere transition-opacity ${r.isActive ? 'opacity-100' : 'opacity-70'
                  }`}>
                <div className="flex items-center gap-3">

                  <div>
                    <p className="text-sm font-medium text-ink">{r.title}</p>
                    {allAnimals && <Link className="inline-flex min-h-11 items-center text-sm text-accent hover:underline" to={`/pets/${r.petId}`}>
                      <bdi>{r.pet.name}</bdi>
                    </Link>}
                    <p className="text-xs text-muted">
                      {new Date(r.remindAt).toLocaleTimeString(language === 'ur' ? 'ur-PK' : 'en-GB', { hour: '2-digit', minute: '2-digit' })} ·{' '}
                      {r.days.includes('daily')
                        ? t('everyDay')
                        : r.days.map(d => t(d)).join(', ')}
                    </p>
                  </div>
                </div>
                <div className="ms-auto flex flex-wrap items-center justify-end gap-1">
                  <button type="button" disabled={adding} onClick={() => openForm(r)}
                    className="rounded-control px-3 text-sm text-accent hover:bg-surface">{t('edit')}</button>
                  {/* Toggle */}
                  <button type="button" disabled={adding} data-reminder-switch role="switch" aria-checked={r.isActive} aria-label={t('toggleReminder')}
                    onClick={() => toggleActive(r)} className="relative flex-[0_0_44px] w-11 min-h-11 cursor-pointer before:absolute before:content-[''] before:start-[3px] before:top-3 before:w-9.5 before:h-5.5
              before:rounded-full before:bg-line aria-checked:before:bg-[#7c3aed] [&_span]:absolute [&_span]:start-1.5
              [&_span]:top-[15px] [&_span]:w-4 [&_span]:h-4 [&_span]:rounded-full [&_span]:bg-white
              [&_span]:transition-[transform] [&_span]:duration-[150ms] [&_span]:ease-[ease]
              aria-checked:[&_span]:translate-x-4 rtl:aria-checked:[&_span]:-translate-x-4">
                    <span aria-hidden="true" />
                  </button>
                  <button type="button" disabled={adding} aria-label={t('remove')} onClick={() => handleDelete(r)}
                    className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
              font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
              duration-[160ms] ease-[ease] disabled:opacity-[0.55] disabled:cursor-wait text-[#a52940] dark:text-[#fda4af]
              hover:bg-surface hover:shadow-[inset_0_1px_0_#ffffff55,0_5px_14px_#27233512] glass">
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </div >
  )
}

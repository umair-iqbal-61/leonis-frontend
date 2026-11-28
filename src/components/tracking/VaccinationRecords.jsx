import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'
import { marketButton, marketInput, marketPrimary } from '../../lib/marketplace'
import { recordText } from '../../lib/recordLanguage'

const empty = { vaccineKey: '', vaccineName: '', dateGiven: '', nextDue: '', vetName: '', notes: '' }

export default function VaccinationRecords({ petId, language }) {
  const t = key => recordText(language, key)
  const url = `/pets/${petId}/vaccinations`
  const [history, setHistory] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const firstField = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(url, { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setHistory(result) })
      .catch(() => { if (!controller.signal.aborted) setError('error') })
    return () => controller.abort()
  }, [attempt, url])

  useEffect(() => {
    if (showForm) firstField.current?.focus()
  }, [showForm, editing])

  const options = history?.options ?? []
  const field = key => event => setForm(current => ({ ...current, [key]: event.target.value }))

  function openForm(record = null) {
    setEditing(record)
    setForm(record ? {
      vaccineKey: record.vaccineKey ?? '',
      vaccineName: record.vaccineKey ? '' : record.vaccineName,
      dateGiven: record.dateGiven.slice(0, 10),
      nextDue: record.nextDue?.slice(0, 10) ?? '',
      vetName: record.vetName ?? '',
      notes: record.notes ?? '',
    } : empty)
    setError('')
    setShowForm(true)
  }

  async function write(id, method) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const options = { method }
      if (method !== 'DELETE') options.body = JSON.stringify(form)
      await apiFetch(id ? `${url}/${id}` : url, options)
      if (method !== 'DELETE' || id === editing?.id) setShowForm(false)
      setHistory(await apiFetch(url))
    } catch (error) {
      const keys = { INVALID_VACCINATION: 'invalidVaccination', INVALID_VACCINE_OPTION: 'invalidVaccineOption' }
      setError(keys[error.code] ?? 'error')
    } finally {
      setBusy(false)
    }
  }

  return <section className="min-w-0 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-lg font-semibold">{t('vaccinations')}</h3>
      <button type="button" className={marketPrimary} disabled={!history || busy} onClick={() => openForm()}>{t('addVaccination')}</button>
    </div>
    {error && !showForm && <div className="space-y-2">
      <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{t(error)}</p>
      <button type="button" className={marketButton} onClick={() => { setError(''); setAttempt(n => n + 1) }}>{t('tryAgain')}</button>
    </div>}
    {showForm && <form aria-label={t(editing ? 'editVaccination' : 'addVaccination')} onSubmit={event => {
      event.preventDefault()
      write(editing?.id, editing ? 'PUT' : 'POST')
    }}>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        {(options.length > 0 || editing?.vaccineKey) && <label className="grid gap-2 text-sm sm:col-span-2">{t('vaccineOption')}
          <select ref={firstField} className={marketInput} value={form.vaccineKey} onChange={field('vaccineKey')}>
            <option value="">{t('customVaccine')}</option>
            {editing?.vaccineKey && !options.includes(editing.vaccineKey) &&
              <option value={editing.vaccineKey}>{t(editing.vaccineKey)}</option>}
            {options.map(key => <option key={key} value={key}>{t(key)}</option>)}
          </select>
        </label>}
        {!form.vaccineKey && <label className="grid gap-2 text-sm sm:col-span-2">{t('vaccineName')}
          <input ref={!options.length && !editing?.vaccineKey ? firstField : undefined} className={marketInput}
            value={form.vaccineName} onChange={field('vaccineName')} maxLength={100} required />
        </label>}
        <label className="grid gap-2 text-sm">{t('dateGiven')}
          <input type="date" required className={marketInput} value={form.dateGiven} onChange={field('dateGiven')} />
        </label>
        <label className="grid gap-2 text-sm">{t('nextDue')}
          <input type="date" className={marketInput} value={form.nextDue} onChange={field('nextDue')} />
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">{t('vetName')}
          <input className={marketInput} maxLength={100} value={form.vetName} onChange={field('vetName')} />
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">{t('notes')}
          <textarea className={marketInput} maxLength={2000} rows={3} value={form.notes} onChange={field('notes')} />
        </label>
        {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300 sm:col-span-2">{t(error)}</p>}
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button className={marketPrimary}>{t(busy ? 'saving' : editing ? 'save' : 'add')}</button>
          <button type="button" className={marketButton} onClick={() => { setError(''); setShowForm(false) }}>{t('cancel')}</button>
        </div>
      </fieldset>
    </form>}
    {!history && !error && <p role="status" className="text-muted">{t('load')}</p>}
    {history?.data.length === 0 && <p className="text-muted">{t('noVaccinations')}</p>}
    {history?.data.length > 0 && <ul className="divide-y divide-line">
      {history.data.map(record => {
        const nextDue = record.nextDue?.slice(0, 10)
        return <li key={record.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
          <div className="min-w-0 space-y-1 text-sm wrap-anywhere">
            <p className="font-semibold">{record.vaccineKey ? t(record.vaccineKey) : record.vaccineName}</p>
            <p className="text-muted">{t('dateGiven')} <bdi>{record.dateGiven.slice(0, 10)}</bdi></p>
            {nextDue && <p className="text-muted">{t('nextDue')} <bdi>{nextDue}</bdi>
              {nextDue < history.today && <span className="ms-2 font-semibold text-amber-800 dark:text-amber-300">{t('vaccinationOverdue')}</span>}
            </p>}
            {record.vetName && <p>{t('vetName')} · {record.vetName}</p>}
            {record.notes && <p>{record.notes}</p>}
          </div>
          <div className="ms-auto flex flex-wrap gap-2">
            <button type="button" className={marketButton} disabled={busy} onClick={() => openForm(record)}>{t('edit')}</button>
            <button type="button" className={marketButton} disabled={busy} onClick={() => {
              if (window.confirm(t('confirmRecordDelete'))) write(record.id, 'DELETE')
            }}>{t('remove')}</button>
          </div>
        </li>
      })}
    </ul>}
  </section>
}

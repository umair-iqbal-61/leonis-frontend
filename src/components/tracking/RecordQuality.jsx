import { CareHeading, CareState } from './CareView'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { apiFetch } from '../../lib/api'
import { recordText } from '../../lib/recordLanguage'

const decisions = { OPEN: 'reopen', REVIEWED: 'review', DISMISSED: 'dismiss', RESOLVED: 'resolve' }
const calendarFields = new Set(['dateGiven', 'nextDue', 'visitDate', 'nextVisit', 'recordedOn'])
const calendarOptions = { day: 'numeric', month: 'short', year: 'numeric' }

function formatEvidence(field, value, formatters, t) {
  if (value == null || value === '') return t('missing')
  const formatter = field === 'createdAt' ? formatters.time : calendarFields.has(field) ? formatters.date : null
  if (!formatter) return t(value)

  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return String(value)
  return formatter.formatToParts(date)
    .map(part => part.type === 'dayPeriod' ? part.value.toLocaleUpperCase(formatter.resolvedOptions().locale) : part.value)
    .join('')
}

export default function RecordQuality({ petId, petName, language }) {
  const [report, setReport] = useState(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const url = `/pets/${petId}/quality`
  const t = (key, parameters) => recordText(language, key, parameters)
  const locale = language === 'ur' ? 'ur-PK' : 'en-GB'
  const formatters = {
    time: new Intl.DateTimeFormat(locale, { ...calendarOptions, hour: 'numeric', minute: '2-digit', hour12: true }),
    date: new Intl.DateTimeFormat(locale, { ...calendarOptions, timeZone: 'UTC' }),
  }

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(url, { signal: controller.signal })
      .then(({ data }) => setReport(data))
      .catch(() => { if (!controller.signal.aborted) setError(true) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [url])

  async function update(findingId, status) {
    setError(false)
    setBusy(true)
    try {
      if (findingId) {
        await apiFetch(`${url}/findings/${findingId}`, { method: 'PATCH', body: JSON.stringify({ status }) })
      }
      const { data } = await apiFetch(findingId ? url : `${url}/check`, { method: findingId ? 'GET' : 'POST' })
      setReport(data)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  const content = report && (
    <>
      <dl className="grid grid-cols-3 gap-4 py-4 border-y border-v2-line [&_dt]:text-[12px] [&_dt]:text-v2-muted [&_dd]:mt-1 [&_dd]:text-[20px] [&_dd]:font-semibold">
        {Object.entries(report.counts).map(([key, value]) => (
          <div key={key} className="quality-count rounded-xl bg-v2-muted-surface p-3">
            <dt>{t(key)}</dt><dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {!report.findings.length && <>
        <div className="print:hidden"><CareState icon="quality">{t('empty')}</CareState></div>
        <p className="hidden print:block">{t('empty')}</p>
      </>}
      <ul className="space-y-3">
        {report.findings.map(item => (
          <li key={item.id} data-report-finding className="space-y-3 rounded-xl border border-v2-line bg-v2-canvas p-4 wrap-anywhere">
            <p className="text-sm text-v2-muted">
              {[t(item.dimension), t(item.severity), t(item.status.toLowerCase()), !item.active && t('inactive')].filter(Boolean).join(' · ')}
            </p>
            <p className="wrap-anywhere">{t(item.explanationKey, {
              ...item.parameters,
              ...(item.ruleId === 'vaccinationHistoryMissing' && {
                missing: new Intl.ListFormat(language).format(item.parameters.missing.map(key => t(key))),
              }),
            })}</p>
            {item.source && (
              <p className="text-xs">
                <a className="text-v2-accent underline underline-offset-2" href={item.source.url}>{item.source.title}</a>
              </p>
            )}
            <ul className="grid grid-cols-2 gap-3 [&>li]:min-w-0 [&>li]:p-3 [&>li]:bg-v2-canvas [&>li]:rounded-xl [&>li]:text-[13px] max-md:grid-cols-1">
              {item.records.map(record => (
                <li key={`${record.type}-${record.id}`} className="quality-record">
                  <p className="font-medium">{t(record.type)} <bdi>#{record.id}</bdi></p>
                  {record.values ? (
                    <dl className="space-y-1">
                      {record.fields.map(field => (
                        <div key={field} className="flex flex-wrap gap-1">
                          <dt>{t(field)}</dt><dd className="wrap-anywhere"><bdi>{formatEvidence(field, record.values[field], formatters, t)}</bdi></dd>
                        </div>
                      ))}
                    </dl>
                  ) : <p>{t('recordRemoved')}</p>}
                </li>
              ))}
            </ul>
            <div data-report-actions className="flex flex-wrap gap-2">
              {Object.entries(decisions).filter(([status]) => status !== item.status && (status !== 'RESOLVED' || !item.active)).map(([status, label]) => (
                <button key={status} type="button" disabled={busy} onClick={() => update(item.id, status)} className="v2-action text-sm">{t(label)}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <section className="v2-care">
      <CareHeading icon="quality" title={t('quality')}>
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" disabled={busy || loading} onClick={() => update()} className="v2-primary text-sm">{t(busy ? 'pleaseWait' : 'check')}</button>
          {report && <button type="button" disabled={busy} onClick={() => window.print()} className="v2-action text-sm">{t('download')}</button>}
        </div>
      </CareHeading>
      {error && <p role="alert" className="v2-feedback">{t('error')}</p>}
      {!report && !error && <CareState kind="loading">{t('load')}</CareState>}
      {content}
      {report && createPortal(
        <article id="record-quality-print"
          className="hidden print:block print:m-[0.25in] print:text-[#111827] print:bg-white print:text-[11pt]
            print:font-sans print:[&:lang(ur)]:font-urdu wrap-anywhere [color-scheme:light]
            [--color-canvas:#f7f6f3] [--color-ink:#111827] [--color-muted:#4b5563] [--color-line:#d1d5db]
            print:[&_header]:mb-4 print:[&_header]:break-after-avoid print:[&_h1]:text-[20pt] print:[&_h1]:font-bold
            print:[&_:is(dl,[data-report-finding])]:break-inside-avoid print:[&_a]:text-[#312e81]!
            print:[&_:is(p,dl,li,div)]:text-inherit! print:[&_:is(p,dl,li,div)]:bg-transparent!
            print:[&_:is(p,dl,li,div)]:border-gray-300! print:[&_[data-report-actions]]:hidden"
          lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}>
          <header>
            <h1>{t('reportTitle')}</h1>
            <p><bdi>{petName}</bdi> · <bdi>#{petId}</bdi></p>
          </header>
          {content}
        </article>,
        document.body,
      )}
    </section>
  )
}

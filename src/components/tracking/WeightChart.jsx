import { useEffect, useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { apiFetch } from '../../lib/api'
import { formatWeight } from '../../lib/weight'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

const ranges = [
  { label: 'range14', days: 14 },
  { label: 'range30', days: 30 },
  { label: 'range90', days: 90 },
  { label: 'rangeAll', days: null },
]

function ChartReading({ active, payload, label, formatDate, formatReading }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-v2-line bg-v2-surface px-3 py-2 text-v2-ink shadow-sm">
      <p className="text-xs text-v2-muted">{formatDate(label)}</p>
      <p className="mt-1 text-sm font-semibold text-v2-accent"><bdi>{formatReading(payload[0].value)}</bdi></p>
    </div>
  )
}

export default function WeightChart({ petId, revision }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [result, setResult] = useState(null)
  const [range, setRange] = useState(30)
  const locale = language === 'ur' ? 'ur-PK' : 'en-GB'
  const formatDate = (date, options) => new Intl.DateTimeFormat(locale, options || { day: 'numeric', month: 'short' }).format(date)
  const formatReading = weight => `${formatWeight(weight, language)} ${t('kg')}`

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/pets/${petId}/weights`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ petId, revision, data })
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ petId, revision, error: error.message })
      })
    return () => controller.abort()
  }, [petId, revision])

  const ready = result?.petId === petId && result?.revision === revision
  const from = new Date()
  if (range !== null) from.setDate(from.getDate() - range)
  const data = (ready ? result.data ?? [] : [])
    .map(item => ({ id: item.id, date: Date.parse(item.createdAt), weight: Number(item.weight) }))
    .filter(item => range === null || item.date >= from.getTime())
    .sort((a, b) => a.date - b.date)
  const trend = data.length >= 2 ? data.at(-1).weight - data[0].weight : null

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="v2-heading">{t('weightHistory')}</h2>
          {trend !== null && <p className="mt-1 text-xs text-v2-muted">
            <bdi>{trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {formatWeight(Math.abs(trend), language)} {t('overPeriod')}</bdi>
          </p>}
        </div>
        <div className="flex max-w-full flex-wrap rounded-[var(--leonis-radius-full)] border border-v2-line bg-v2-canvas p-1"
          role="group" aria-label={t('chartRange')}>
          {ranges.map(item => (
            <button key={item.label} type="button" aria-pressed={range === item.days} onClick={() => setRange(item.days)}
              className="min-h-11 min-w-11 cursor-pointer rounded-full px-3 text-xs font-medium text-v2-muted hover:text-v2-ink
                aria-pressed:bg-v2-selected aria-pressed:text-v2-selected-ink"
            >{t(item.label)}</button>
          ))}
        </div>
      </div>
      {!ready ? <p role="status" className="grid min-h-48 place-items-center text-sm text-v2-muted">{t('load')}</p>
        : result.error ? <p role="alert" className="rounded-xl bg-v2-danger-surface p-4 text-sm text-v2-danger">{result.error}</p>
        : data.length === 0 ? <p className="grid min-h-48 place-items-center rounded-xl border border-dashed border-v2-line bg-v2-canvas p-5 text-center text-sm text-v2-muted">{t('noWeights')}</p>
        : data.length === 1 ? (
          <p className="grid min-h-36 content-center gap-1 rounded-xl border border-v2-line bg-v2-canvas px-4 text-center text-v2-muted">
            <time className="text-sm" dateTime={new Date(data[0].date).toISOString()}>{formatDate(data[0].date, { dateStyle: 'medium' })}</time>
            <strong className="text-2xl text-v2-ink tabular-nums"><bdi>{formatReading(data[0].weight)}</bdi></strong>
          </p>
        ) : (
          <div className="h-55 min-w-0 text-v2-muted" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }} aria-label={t('weightHistory')}>
                <CartesianGrid strokeDasharray="3 4" stroke="var(--leonis-border)" vertical={false} />
                <XAxis dataKey="date" type="number" scale="time" domain={['dataMin', 'dataMax']}
                  tickFormatter={date => formatDate(date)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="currentColor" />
                <YAxis width={60} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="currentColor"
                  domain={[value => Math.max(0, value - 0.2), value => value + 0.2]} tickFormatter={formatReading} />
                <Tooltip content={<ChartReading formatDate={formatDate} formatReading={formatReading} />} />
                <Line type="linear" dataKey="weight" stroke="var(--leonis-accent-text)" strokeWidth={2}
                  dot={{ fill: 'var(--leonis-surface)', stroke: 'var(--leonis-accent-text)', r: 3, strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: 'var(--leonis-accent-text)', strokeWidth: 0 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      {data.length >= 2 && (
        <>
          <dl className="grid grid-cols-3 gap-2 border-t border-v2-line pt-3 text-center">
            {[
              { label: 'lowest', value: Math.min(...data.map(item => item.weight)) },
              { label: 'average', value: data.reduce((sum, item) => sum + item.weight, 0) / data.length },
              { label: 'highest', value: Math.max(...data.map(item => item.weight)) },
            ].map(item => (
              <div key={item.label} className="min-w-0">
                <dt className="text-xs text-v2-muted">{t(item.label)}</dt>
                <dd className="mt-1 text-sm font-semibold wrap-anywhere tabular-nums"><bdi>{formatReading(item.value)}</bdi></dd>
              </div>
            ))}
          </dl>
          <details>
            <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-medium text-v2-accent">{t('weightData')}</summary>
            <ul className="divide-y divide-v2-line border-y border-v2-line text-sm">
              {data.map(item => (
                <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3">
                  <time dateTime={new Date(item.date).toISOString()}>{formatDate(item.date, { dateStyle: 'medium', timeStyle: 'short' })}</time>
                  <bdi>{formatReading(item.weight)}</bdi>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  )
}

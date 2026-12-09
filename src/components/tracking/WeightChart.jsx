import { useEffect, useState } from 'react'
import WorkspaceIcon from '../WorkspaceIcon'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { apiFetch } from '../../lib/api'
import { formatWeight } from '../../lib/weight'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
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

export default function WeightChart({ petId, revision, compact = false }) {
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
  const plotSize = compact ? 'h-38 sm:h-46' : 'h-48 sm:h-55'
  const data = (ready ? result.data ?? [] : [])
    .filter(item => item.weight != null && item.weight !== '')
    .map(item => ({ id: item.id, date: Date.parse(item.createdAt), weight: Number(item.weight) }))
    .filter(item => Number.isFinite(item.date) && Number.isFinite(item.weight) && (range === null || item.date >= from.getTime()))
    .sort((a, b) => a.date - b.date)
  const trend = data.length >= 2 ? data.at(-1).weight - data[0].weight : null

  const statistics = data.length >= 2 && (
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
  )

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="v2-heading flex items-center gap-2.5"><WorkspaceIcon name="chart" className="size-6 shrink-0 text-v2-accent" />{t('weightHistory')}</h2>
            {data.length >= 2 && <span className="rounded-md bg-v2-muted-surface px-2 py-1 text-xs text-v2-muted">{t('kg')}</span>}
          </div>
          {trend !== null && <p className="mt-1 text-xs text-v2-muted">
            <bdi>{trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {formatWeight(Math.abs(trend), language)} {t('overPeriod')}</bdi>
          </p>}
        </div>
        <div className="v2-glass flex max-w-full flex-wrap rounded-full border border-v2-line p-1"
          role="group" aria-label={t('chartRange')}>
          {ranges.map(item => (
            <button key={item.label} type="button" aria-pressed={range === item.days} onClick={() => setRange(item.days)}
              className="v2-nav-state min-h-11 min-w-11 cursor-pointer rounded-full px-3 text-xs font-medium text-v2-muted hover:text-v2-ink
                aria-pressed:bg-v2-selected aria-pressed:text-v2-selected-ink"
            >{t(item.label)}</button>
          ))}
        </div>
      </div>
      {!ready ? <p role="status" className={`grid place-items-center text-sm text-v2-muted ${plotSize}`}>{t('load')}</p>
        : result.error ? <p role="alert" className="rounded-xl bg-v2-danger-surface p-4 text-sm text-v2-danger">{result.error}</p>
        : data.length === 0 ? <p className={`grid place-items-center rounded-xl border border-dashed border-v2-line bg-v2-canvas p-5 text-center text-sm text-v2-muted ${plotSize}`}>{t('noWeights')}</p>
        : data.length === 1 ? (
          <p className={`grid content-center gap-1 rounded-xl border border-v2-line bg-v2-canvas px-4 text-center text-v2-muted ${plotSize}`}>
            <time className="text-sm" dateTime={new Date(data[0].date).toISOString()}>{formatDate(data[0].date, { dateStyle: 'medium' })}</time>
            <strong className="text-2xl text-v2-ink tabular-nums"><bdi>{formatReading(data[0].weight)}</bdi></strong>
          </p>
        ) : (
          <div className={`v2-weight-plot min-w-0 text-v2-muted ${plotSize}`} dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 14, left: 0, bottom: 0 }} aria-label={t('weightHistory')}>
                <CartesianGrid strokeDasharray="3 4" stroke="var(--leonis-border)" vertical={false} />
                <XAxis dataKey="date" type="number" scale="time" minTickGap={18} interval="preserveStartEnd" domain={['dataMin', 'dataMax']}
                  tickFormatter={date => formatDate(date)} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} stroke="currentColor" />
                <YAxis width={data.reduce((max, item) => Math.max(max, item.weight), 0) >= 1000 ? 50 : 42} tickCount={4} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} stroke="currentColor"
                  domain={[value => Math.max(0, value - 0.2), value => value + 0.2]} tickFormatter={value => formatWeight(value, language)} />
                <Tooltip isAnimationActive={false} content={<ChartReading formatDate={formatDate} formatReading={formatReading} />} />
                <Area type="linear" dataKey="weight" baseValue="dataMin" stroke="var(--leonis-accent-text)" strokeWidth={2}
                  fill="var(--leonis-accent)" fillOpacity={0.14}
                  dot={{ fill: 'var(--leonis-surface)', stroke: 'var(--leonis-accent-text)', r: 3, strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: 'var(--leonis-accent-text)', strokeWidth: 0 }} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      {data.length >= 2 && (
        <>
          {!compact && statistics}
          <details>
            <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-medium text-v2-accent">{t('weightData')}</summary>
            {compact && statistics}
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

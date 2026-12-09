import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'
import { recordText } from '../lib/recordLanguage'
import { formatWeight } from '../lib/weight'
import WorkspaceIcon from './WorkspaceIcon'

const recordTypes = [
  { endpoint: 'meals', label: 'meal', icon: 'meal', tint: 'bg-v2-honey text-v2-ink' },
  { endpoint: 'weights', label: 'weight', icon: 'scale', tint: 'bg-v2-lavender text-v2-lavender-ink' },
]

export default function PetRecentRecords({ petId, language, weightReadings, onAdd }) {
  const [meals, setMeals] = useState(null)
  const t = key => recordText(language, key)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/pets/${petId}/meals`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setMeals({ data })
      })
      .catch(() => {
        if (!controller.signal.aborted) setMeals({ error: true })
      })
    return () => controller.abort()
  }, [petId])

  const date = new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium' })

  return (
    <section className="v2-panel shadow-(--leonis-shadow-sm)">
      <h2 className="v2-heading flex items-center gap-2.5"><WorkspaceIcon name="clock" className="size-6 shrink-0 text-v2-accent" />{t('recentRecords')}</h2>
      {!meals || !weightReadings ? <p role="status" className="mt-2 text-sm text-v2-muted">{t('load')}</p> : (
        <ul className="mt-2 divide-y divide-v2-line">
          {recordTypes.map(({ endpoint, label, icon, tint }) => {
            const result = endpoint === 'meals' ? meals : weightReadings
            const latest = result.data?.reduce((newest, item) =>
              !newest || Date.parse(item.createdAt) > Date.parse(newest.createdAt) ? item : newest, null)
            const value = latest && (endpoint === 'meals' ? latest.amount : `${formatWeight(latest.weight, language)} ${t('kg')}`)
            return (
              <li key={endpoint} className="flex flex-wrap items-center gap-2.5 py-2.5">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tint}`}><WorkspaceIcon name={icon} className="size-5" /></span>
                <div className="min-w-0 grow">
                  <p className="text-sm font-semibold wrap-anywhere"><bdi>{latest?.name || t(label)}</bdi></p>
                  <p className="text-xs text-v2-muted">
                    {latest ? <time dateTime={latest.createdAt}>{date.format(new Date(latest.createdAt))}</time>
                      : result.error ? t('error') : t(endpoint === 'meals' ? 'noMeals' : 'noWeights')}
                  </p>
                </div>
                {value && <bdi className={`max-w-full rounded-lg px-2 py-1 text-sm wrap-anywhere ${tint}`}>{value}</bdi>}
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="v2-primary grow text-sm" onClick={() => onAdd('Meals')}>
          <WorkspaceIcon name="plus" className="size-4 shrink-0" />{t('addMeal')}
        </button>
        <button type="button" className="v2-action grow text-sm" onClick={() => onAdd('Weight')}>
          <WorkspaceIcon name="scale" className="size-4 shrink-0" />{t('logWeight')}
        </button>
      </div>
    </section>
  )
}

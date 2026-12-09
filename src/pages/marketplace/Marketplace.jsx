import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { marketText, marketSpecies, marketButton, marketPrimary, marketInput } from '../../lib/marketplace'
import ListingCard from '../../components/ListingCard'
import { CommerceFilters, CommerceState } from '../../components/commerce/CommerceView'

export default function Marketplace({ owner = false }) {
  const { language } = useLanguage()
  const t = (key, params) => marketText(language, key, params)
  const [search, setSearch] = useSearchParams()
  const query = search.toString()
  const [response, setResponse] = useState(null)
  const [retry, setRetry] = useState(0)
  const result = response?.query === query && response.retry === retry ? response : null

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(owner ? '/listings/mine' : `/listings?${query}`, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setResponse({ query, retry, data }) })
      .catch(() => { if (!controller.signal.aborted) setResponse({ query, retry, error: true }) })
    return () => controller.abort()
  }, [query, owner, retry])

  function filter(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const next = {}
    if (fields.get('species')) next.species = fields.get('species')
    if (fields.get('location').trim()) next.location = fields.get('location').trim()
    setSearch(next)
    setRetry(value => value + 1)
  }

  const species = search.get('species'), location = search.get('location')
  const page = Number(search.get('page') || 1)
  return <section className="grid min-w-0 gap-5 sm:gap-6">
    {!owner && <CommerceFilters label={t('filters')} applied={[species && recordText(language, species), location].filter(Boolean)}
      columns="sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]" onSubmit={filter}>
      <label>{t('species')}
        <select className={marketInput} key={query} key={species} name="species" defaultValue={species || ''}>
          <option value="">{t('allSpecies')}</option>{marketSpecies.map(value => <option key={value} value={value}>{recordText(language, value)}</option>)}
        </select>
      </label>
      <label>{t('location')}<input className={marketInput} key={query} key={location} name="location" maxLength={100} defaultValue={location || ''} /></label>
      <button className={marketPrimary}>{t('filter')}</button>
    </CommerceFilters>}
    {result?.error ? <CommerceState kind="error" action={<button className={marketButton} onClick={() => setRetry(value => value + 1)}>{t('retry')}</button>}>{t('failed')}</CommerceState>
      : !result ? <CommerceState kind="loading">{t('loading')}</CommerceState>
      : !result.data.data.length ? <CommerceState icon="marketplace"><strong className="block text-v2-ink">{t('noListings')}</strong>{t(owner ? 'noMine' : 'noListingsHint')}</CommerceState>
      : <div className="grid gap-3 min-[380px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">{result.data.data.map(item => <ListingCard key={item.id} item={item} owner={owner} />)}</div>}
    {!owner && result?.data?.total > 20 && <nav className="flex flex-wrap items-center justify-between gap-2 border-t border-v2-line pt-4" aria-label={t('page', { page })}>
      <button className={marketButton} disabled={page <= 1} onClick={() => setSearch({ ...Object.fromEntries(search), page: page - 1 })}>{t('previous')}</button>
      <span className="text-sm">{t('page', { page })}</span>
      <button className={marketButton} disabled={page * 20 >= result.data.total} onClick={() => setSearch({ ...Object.fromEntries(search), page: page + 1 })}>{t('next')}</button>
    </nav>}
  </section>
}

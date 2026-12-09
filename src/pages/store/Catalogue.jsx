import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { useCart } from '../../hooks/useCart'
import { recordText } from '../../lib/recordLanguage'
import { marketSpecies } from '../../lib/marketplace'
import { storeText, storeCategories, storeInput, storeButton, storePrimary, formatPrice, storeError } from '../../lib/store'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import CommercePhoto from '../../components/commerce/CommercePhoto'
import { CommerceFilters, CommerceState } from '../../components/commerce/CommerceView'

export default function Catalogue() {
  const { language } = useLanguage(), { add } = useCart()
  const t = (key, params) => storeText(language, key, params)
  const [params, setParams] = useSearchParams(), query = params.toString()
  const [response, setResponse] = useState(null)
  const [notice, setNotice] = useState('')
  const [retry, setRetry] = useState(0)
  const result = response?.query === query && response.retry === retry ? response : null

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([apiFetch(`/store/products?${query}`, { signal: controller.signal }), apiFetch('/store/settings', { signal: controller.signal })])
      .then(([products, config]) => {
        if (!controller.signal.aborted) setResponse({ products, settings: config.data, query, retry })
      }).catch(error => {
        if (!controller.signal.aborted) setResponse({ error: storeError(error), query, retry })
      })
    return () => controller.abort()
  }, [query, retry])

  function filter(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget), next = {}
    for (const field of ['search', 'species', 'category']) if (fields.get(field)?.trim()) next[field] = fields.get(field).trim()
    setParams(next)
    setRetry(value => value + 1)
  }

  const page = Number(params.get('page') || 1)
  const search = params.get('search'), species = params.get('species'), category = params.get('category')
  const settings = result?.settings
  return <section className="grid min-w-0 gap-5 sm:gap-6">
    {settings && <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-v2-line bg-v2-muted-surface px-4 py-3" role="status">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-v2-honey text-v2-ink"><WorkspaceIcon name="parcel" className="size-5" /></span>
      <div className="min-w-0">
        {settings.checkoutEnabled && <p className="font-semibold">{t('COD')}</p>}
        <p className="text-sm leading-relaxed text-v2-muted wrap-anywhere">{settings.checkoutEnabled
          ? t('standardNotice', { weight: settings.standardWeightLimitGrams / 1000, fee: formatPrice(settings.standardFee, language) })
          : t('closed')}</p>
      </div>
    </div>}
    <CommerceFilters label={t('filters')} applied={[search, species && recordText(language, species), category && t(category)].filter(Boolean)}
      columns="sm:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" onSubmit={filter}>
      <label>{t('search')}<input className={storeInput} key={query} key={search} name="search" maxLength={100} defaultValue={search || ''} /></label>
      <label>{t('species')}<select className={storeInput} key={query} key={species} name="species" defaultValue={species || ''}><option value="">{t('allSpecies')}</option>{marketSpecies.map(value => <option key={value} value={value}>{recordText(language, value)}</option>)}</select></label>
      <label>{t('category')}<select className={storeInput} key={query} key={category} name="category" defaultValue={category || ''}><option value="">{t('all')}</option>{storeCategories.map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label>
      <button className={storePrimary}>{t('filter')}</button>
    </CommerceFilters>
    <p role="status" className={notice ? 'rounded-xl bg-v2-honey p-3 text-sm text-v2-ink' : 'sr-only'}>{notice && t(notice)}</p>
    {result?.error ? <CommerceState kind="error" action={<button className={storeButton} onClick={() => setRetry(value => value + 1)}>{t('reload')}</button>}>{t(result.error)}</CommerceState>
      : !result ? <CommerceState kind="loading">{t('loading')}</CommerceState>
      : !result.products.data.length ? <CommerceState icon="store">{t('empty')}</CommerceState>
      : <div className="grid gap-4 min-[390px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">{result.products.data.map(product => <article key={product.id} className="flex min-w-0 flex-col rounded-2xl border border-v2-line bg-v2-surface p-1">
        <Link to={`/store/products/${product.id}`} className="group block rounded-xl">
          <CommercePhoto src={product.photos[0]?.url} fallback={t('noPhotos')} lazy fit="object-contain" className="aspect-square rounded-xl" />
          <div className="px-2.5 pt-3 sm:px-3">
            <h2 className="v2-heading text-xl wrap-anywhere group-hover:text-v2-accent sm:text-2xl">{product.name}</h2>
            <p className="mt-1 text-sm text-v2-muted">{t(product.category)} · <bdi>{product.weightGrams / 1000} kg</bdi></p>
          </div>
        </Link>
        {product.requiresQuote && <p className="px-2.5 pt-1 sm:px-3 text-sm text-v2-muted">{t('quoteItem')}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 px-2.5 pb-3 pt-3 sm:px-3">
          <p className="font-semibold text-v2-accent"><bdi>{formatPrice(product.price, language)}</bdi></p>
          <button className={`${settings.checkoutEnabled ? storePrimary : storeButton} max-w-full px-2 sm:px-4`} disabled={!product.stock} onClick={() => setNotice(add(product.id) ? 'added' : 'fullCart')}>
            <WorkspaceIcon name="cart" className="size-4" />{t(product.stock ? 'add' : 'outOfStock')}
          </button>
        </div>
      </article>)}</div>}
    {result?.products?.total > 20 && <nav className="flex flex-wrap items-center justify-between gap-2 border-t border-v2-line pt-4" aria-label={t('page', { page })}>
      <button className={storeButton} disabled={page <= 1} onClick={() => setParams({ ...Object.fromEntries(params), page: page - 1 })}>{t('prev')}</button>
      <span className="text-sm">{t('page', { page })}</span>
      <button className={storeButton} disabled={page * 20 >= result.products.total} onClick={() => setParams({ ...Object.fromEntries(params), page: page + 1 })}>{t('next')}</button>
    </nav>}
  </section>
}

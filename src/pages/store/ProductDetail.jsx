import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { useCart } from '../../hooks/useCart'
import { storeText, storeButton, storePrimary, formatPrice, storeError } from '../../lib/store'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import { CommerceGallery } from '../../components/commerce/CommercePhoto'
import { CommerceState } from '../../components/commerce/CommerceView'

export default function ProductDetail() {
  const { id } = useParams()
  return <Product id={id} key={id} />
}

function Product({ id }) {
  const { language } = useLanguage(), { add } = useCart()
  const t = (key, params) => storeText(language, key, params)
  const [item, setItem] = useState(null), [error, setError] = useState(''), [notice, setNotice] = useState('')
  const [checkoutEnabled, setCheckoutEnabled] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/store/products/${id}`, { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setItem(data)
    }).catch(error => {
      if (!controller.signal.aborted) setError(storeError(error))
    })
    apiFetch('/store/settings', { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setCheckoutEnabled(data.checkoutEnabled)
    }).catch(() => { /* Cart checks availability independently before checkout. */ })
    return () => controller.abort()
  }, [id, retry])

  if (error) return <CommerceState kind="error" action={<div className="flex flex-wrap gap-2">
    <Link className={storeButton} to="/store">{t('browse')}</Link>
    {error !== 'NOT_FOUND' && <button className={storeButton} onClick={() => { setError(''); setRetry(value => value + 1) }}>{t('reload')}</button>}
  </div>}>{t(error)}</CommerceState>
  if (!item) return <CommerceState kind="loading">{t('loading')}</CommerceState>
  return <article className="min-w-0">
    <Link className="mb-4 inline-flex min-h-11 items-center text-sm font-medium text-v2-accent hover:underline" to="/store">{t('browse')}</Link>
    <div className="grid items-start gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <CommerceGallery photos={item.photos} title={item.name} fallback={t('noPhotos')} photoLabel={number => t('photoAlt', { number })} fit="object-contain" frame="aspect-[3/2]" />
      <div className="min-w-0">
        <p className="text-sm font-medium text-v2-muted">{t(item.category)}</p>
        <h1 className="v2-title mt-2 wrap-anywhere md:text-[clamp(2.25rem,3.75vw,3.25rem)] md:leading-[1.06]">{item.name}</h1>
        <p className="my-5 inline-block rounded-xl bg-v2-honey px-3 py-1.5 text-xl font-semibold text-v2-ink"><bdi>{formatPrice(item.price, language)}</bdi></p>
        <p className="whitespace-pre-wrap leading-relaxed wrap-anywhere">{item.description}</p>
        <div className="mt-5 space-y-2 rounded-2xl border border-v2-line bg-v2-surface p-4 text-sm text-v2-muted">
          <p>{t('weight')}: <bdi>{item.weightGrams / 1000} kg</bdi></p>
          <p>{t(item.requiresQuote ? 'quoteItem' : 'standardItem')}</p>
          {checkoutEnabled === false && <p className="font-semibold text-v2-ink" role="status">{t('closed')}</p>}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className={checkoutEnabled === true ? storePrimary : storeButton} disabled={!item.stock} onClick={() => setNotice(add(item.id) ? 'added' : 'fullCart')}>
            <WorkspaceIcon name="cart" className="size-4" />{t(item.stock ? 'add' : 'outOfStock')}
          </button>
          <Link className={storeButton} to="/store/cart">{t('cart')}</Link>
        </div>
        <p role="status" className={notice ? 'mt-4 text-sm font-medium text-v2-accent' : 'sr-only'}>{notice && t(notice)}</p>
      </div>
    </div>
  </article>
}

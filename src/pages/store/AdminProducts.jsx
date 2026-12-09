import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CommerceState } from '../../components/commerce/CommerceView'
import CommercePhoto from '../../components/commerce/CommercePhoto'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { storeText, storeButton, storePrimary, formatPrice, storeError } from '../../lib/store'
export default function AdminProducts() {
  const { language } = useLanguage(), t = key => storeText(language, key)
  const [retry, setRetry] = useState(0)
  const [items, setItems] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/store/admin/products', { signal: controller.signal }).then(({ data }) => { if (!controller.signal.aborted) setItems(data) })
      .catch(error => { if (!controller.signal.aborted) setError(storeError(error)) })
    return () => controller.abort()
  }, [retry])
  return <section><div className="flex flex-wrap items-center justify-between gap-4 mb-7"><h1 className="v2-title wrap-anywhere">{t('products')}</h1><Link className={storePrimary} to="/store/admin/products/new">{t('create')}</Link></div>
    {error ? <CommerceState kind="error" action={<button className={storeButton} onClick={() => { setError(''); setRetry(value => value + 1) }}>{t('reload')}</button>}>{t(error)}</CommerceState>
      : !items ? <CommerceState kind="loading">{t('loading')}</CommerceState>
      : !items.length ? <CommerceState icon="parcel">{t('empty')}</CommerceState>
      : <ul className="v2-panel divide-y divide-v2-line">{items.map(item => <li key={item.id}>
        <Link className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-3 hover:bg-v2-muted-surface sm:gap-4" to={`/store/admin/products/${item.id}`}>
          <CommercePhoto src={item.photos?.[0]?.url} className="size-12 shrink-0 rounded-lg sm:size-15" lazy />
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="min-w-0"><h2 className="font-semibold text-v2-accent wrap-anywhere">{item.name}</h2>
              <p className="mt-1 text-sm text-v2-muted">{t(item.active ? 'activeLabel' : 'inactive')} · {t('stock')}: <bdi>{item.stock}</bdi></p></div>
            <p className="text-sm font-semibold"><bdi>{formatPrice(item.price, language)}</bdi></p>
          </div>
        </Link>
      </li>)}</ul>}
  </section>
}

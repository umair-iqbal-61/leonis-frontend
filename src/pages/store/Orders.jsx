import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CommerceState } from '../../components/commerce/CommerceView'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { storeText, storeButton, formatPrice, storeError } from '../../lib/store'
export default function Orders({ admin = false }) {
  const { language } = useLanguage(), t = (key, params) => storeText(language, key, params)
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState(null), [error, setError] = useState(''), [page, setPage] = useState(1)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch(admin ? `/store/admin/orders?page=${page}` : '/store/orders', { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) { setResult({ ...data, page }); setError('') } })
      .catch(error => { if (!controller.signal.aborted) setError(storeError(error)) })
    return () => controller.abort()
  }, [admin, page, retry])
  return <section><h1 className="v2-title mb-5">{t(admin ? 'allOrders' : 'orders')}</h1>
    {error ? <CommerceState kind="error" action={<button className={storeButton} onClick={() => { setError(''); setRetry(value => value + 1) }}>{t('reload')}</button>}>{t(error)}</CommerceState>
      : result?.page !== page ? <CommerceState kind="loading">{t('loading')}</CommerceState>
      : !result.data.length ? <CommerceState icon="parcel">{t('emptyOrders')}</CommerceState>
      : <ul className="v2-panel divide-y divide-v2-line">{result.data.map(order => <li key={order.id}><Link className="flex min-w-0 flex-wrap items-start justify-between gap-3 rounded-lg px-3 py-4 hover:bg-v2-muted-surface" to={admin ? `/store/admin/orders/${order.id}` : `/store/orders/${order.id}`}>
        <div><h2 className="v2-heading text-xl text-v2-accent wrap-anywhere">{t('order', { id: order.id })}</h2><p className="text-sm text-muted mt-1">{new Date(order.createdAt).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-PK')}</p><p className="mt-2 inline-block rounded-lg bg-v2-muted-surface px-2 py-1 text-sm font-medium text-v2-ink wrap-anywhere">{t(order.status)}</p></div>
        <p className="font-semibold"><bdi>{order.total === null ? t('pending') : formatPrice(order.total, language)}</bdi></p>
      </Link></li>)}</ul>}
    {admin && !error && result?.page === page && result.total > 30 && <nav className="mt-5 flex flex-wrap items-center justify-between gap-3" aria-label={t('page', { page })}><button className={storeButton} disabled={page <= 1} onClick={() => setPage(value => value - 1)}>{t('prev')}</button><span>{t('page', { page })}</span><button className={storeButton} disabled={page * 30 >= result.total} onClick={() => setPage(value => value + 1)}>{t('next')}</button></nav>}
  </section>
}

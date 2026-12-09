import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CommerceState } from '../../components/commerce/CommerceView'
import CommercePhoto from '../../components/commerce/CommercePhoto'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { useCart } from '../../hooks/useCart'
import { storeText, storeInput, storeButton, storePrimary, formatPrice, storeError, storeProvinces } from '../../lib/store'
export default function Cart({ session }) {
  const { language } = useLanguage(), cart = useCart(), navigate = useNavigate()
  const t = key => storeText(language, key)
  const key = JSON.stringify(cart.items)
  const [loaded, setLoaded] = useState(null), [review, setReview] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [consent, setConsent] = useState(false)
  const [checkout, setCheckout] = useState('loading'), [retrySettings, setRetrySettings] = useState(0)
  const [address, setAddress] = useState({ recipientName: '', phone: '', address: '', city: '', province: 'Punjab', postalCode: '' })
  const requestId = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/store/settings', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setCheckout(data.checkoutEnabled ? 'open' : 'closed') })
      .catch(() => { if (!controller.signal.aborted) setCheckout('error') })
    return () => controller.abort()
  }, [retrySettings])
  useEffect(() => {
    const controller = new AbortController()
    const items = JSON.parse(key)
    Promise.all(items.map(async item => {
      try { const { data } = await apiFetch(`/store/products/${item.productId}`, { signal: controller.signal }); return { ...item, product: data } }
      catch { return { ...item, product: null } }
    })).then(items => { if (!controller.signal.aborted) setLoaded({ key, items }) })
    return () => controller.abort()
  }, [key])
  const quote = review?.key === key ? review.data : null
  const productsReady = loaded?.key === key
  const canReview = productsReady && loaded.items.every(item => item.product)
  async function submit(event) {
    event.preventDefault()
    if (busy || checkout !== 'open') return
    setBusy(true); setError('')
    try {
      if (!quote) {
        const { data } = await apiFetch('/store/checkout/preview', { method: 'POST', body: JSON.stringify({ items: cart.items }) })
        let intent
        try { intent = JSON.parse(sessionStorage.getItem('leonis-checkout-intent')) } catch { /* Start a new intent if stale browser data cannot be read. */ }
        requestId.current = intent?.quoteId === data.quoteId ? intent.requestId : crypto.randomUUID()
        sessionStorage.setItem('leonis-checkout-intent', JSON.stringify({ quoteId: data.quoteId, requestId: requestId.current }))
        setReview({ key, data }); setConsent(false)
      } else {
        if (!consent) return
        const { data } = await apiFetch('/store/orders', { method: 'POST', body: JSON.stringify({ ...address, items: cart.items, quoteId: quote.quoteId, requestId: requestId.current, consent }) })
        sessionStorage.removeItem('leonis-checkout-intent'); cart.clear(); navigate(`/store/orders/${data.id}`)
      }
    } catch (error) {
      const code = storeError(error); setError(code)
      if (code === 'CHECKOUT_CLOSED') setCheckout('closed')
      if (['QUOTE_CHANGED', 'STOCK_CHANGED', 'CHECKOUT_CLOSED'].includes(code)) { setReview(null); setConsent(false) }
    } finally { setBusy(false) }
  }
  const heading = <h1 className="v2-title mb-5 sm:mb-7">{t('cart')}</h1>
  if (!cart.items.length) return <section>
    {heading}
    <CommerceState icon="cart" action={<Link className={storePrimary} to="/store">{t('browse')}</Link>}>{t('emptyCart')}</CommerceState>
  </section>

  return <section className="min-w-0">
    {heading}
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-7">
      {!loaded ? <CommerceState kind="loading">{t('loading')}</CommerceState> :
        <ul className="v2-panel divide-y divide-v2-line">
          {cart.items.map(item => {
            const previous = loaded.items.find(entry => entry.productId === item.productId)
            const product = previous?.product
            return <li key={item.productId} className="flex min-w-0 items-start gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4">
              <CommercePhoto src={product?.photos[0]?.url} className="size-16 shrink-0 rounded-xl sm:size-20" />
              <div className="min-w-0 flex-1">
                <h2 className="v2-heading text-xl wrap-anywhere">{product
                  ? <Link to={`/store/products/${item.productId}`}>{product.name}</Link>
                  : previous ? t('unavailable') : <span role="status">{t('loading')}</span>}</h2>
                {product ? <p className="mt-1 font-semibold text-v2-accent"><bdi>{formatPrice(product.price, language)}</bdi></p>
                  : previous && <p className="text-sm text-v2-muted">{t('productUnavailable')}</p>}
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <label className="grid gap-1 text-sm">{t('quantity')}
                    <input className={`${storeInput} max-w-24`} type="number" min="1" max="99" step="1" value={item.quantity} disabled={busy}
                      onChange={event => { cart.quantity(item.productId, Number(event.target.value)); setConsent(false) }} />
                  </label>
                  <button className={storeButton} disabled={busy} onClick={() => { cart.remove(item.productId); setConsent(false) }}>{t('remove')}</button>
                </div>
              </div>
            </li>
          })}
        </ul>}
      <div className="min-w-0">
        {checkout === 'loading' ? <CommerceState kind="loading">{t('loading')}</CommerceState>
          : checkout === 'closed' ? <div role="status" className="v2-panel text-sm font-medium">{t('closed')}</div>
          : checkout === 'error' ? <CommerceState kind="error" action={<button type="button" className={storeButton}
            onClick={() => { setCheckout('loading'); setRetrySettings(value => value + 1) }}>{t('reload')}</button>}>{t('failed')}</CommerceState>
          : !session ? <Link className={storePrimary} to="/login" state={{ returnTo: '/store/cart' }}>{t('checkout')} · {language === 'ur' ? 'لاگ ان کریں' : 'Log in'}</Link>
          : <form onSubmit={submit} className="v2-panel grid gap-5">
            <header className="border-b border-v2-line pb-4">
              <h2 className="v2-heading">{t('checkout')}</h2>
              <p className="mt-1 text-sm text-v2-muted">{t('country')}</p>
            </header>
            <fieldset disabled={busy} className="grid min-w-0 gap-5 sm:grid-cols-2">
              {[
                { name: 'recipientName', autoComplete: 'name' },
                { name: 'phone', autoComplete: 'tel', type: 'tel', maxLength: 40, dir: 'ltr' },
                { name: 'city', autoComplete: 'address-level2' },
                { name: 'postalCode', autoComplete: 'postal-code', maxLength: 5, pattern: '[0-9]{5}', dir: 'ltr' },
              ].map(({ name, maxLength = 100, ...field }) => <div key={name} className="min-w-0">
                <label className="grid gap-2 text-sm">{t(name)}
                  <input className={storeInput} {...field} maxLength={maxLength} required={name !== 'postalCode'} value={address[name]}
                    aria-describedby={name === 'phone' ? 'checkout-phone-hint' : undefined}
                    onChange={event => setAddress(current => ({ ...current, [name]: event.target.value }))} />
                </label>
                {name === 'phone' && <p id="checkout-phone-hint" className="mt-2 text-xs text-v2-muted">{t('phoneHint')}</p>}
              </div>)}
              <label className="grid min-w-0 gap-2 text-sm">{t('province')}
                <select className={storeInput} value={address.province} onChange={event => setAddress(current => ({ ...current, province: event.target.value }))}>
                  {storeProvinces.map(value => <option key={value} value={value}>{t(value)}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm sm:col-span-2">{t('address')}
                <textarea className={`${storeInput} min-h-24 resize-y`} required maxLength={500} autoComplete="street-address"
                  value={address.address} onChange={event => setAddress(current => ({ ...current, address: event.target.value }))} />
              </label>
            </fieldset>
            {error && <p role="alert" className="v2-feedback">{t(error)}</p>}
            {quote && <section className="space-y-4 rounded-xl bg-v2-muted-surface p-4" aria-label={t('review')}>
              <dl className="space-y-3">
                {Object.entries({ subtotal: 'subtotal', shippingFee: 'shipping', total: 'total' }).map(([field, label]) => <div key={field} className="flex flex-wrap justify-between gap-3">
                  <dt className={field === 'total' ? 'font-semibold' : 'text-v2-muted'}>{t(label)}</dt>
                  <dd className="font-semibold"><bdi>{quote[field] === null ? t('pending') : formatPrice(quote[field], language)}</bdi></dd>
                </div>)}
              </dl>
              {quote.deliveryMode === 'QUOTE' && <p className="text-sm leading-relaxed text-v2-muted">{t('quoteNotice')}</p>}
              <label className="flex items-start gap-3 text-sm leading-relaxed">
                <input className="mt-1 size-5 shrink-0 accent-v2-primary" type="checkbox" checked={consent} disabled={busy} onChange={event => setConsent(event.target.checked)} />
                {t(quote.deliveryMode === 'QUOTE' ? 'quoteConsent' : 'standardConsent')}
              </label>
            </section>}
            <div><button className={storePrimary} disabled={busy || (quote && !consent) || !canReview}>{t(busy ? 'submitting' : quote ? 'place' : 'review')}</button></div>
          </form>}
      </div>
    </div>
  </section>
}

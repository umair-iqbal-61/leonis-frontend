import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import { CommerceGallery } from '../../components/commerce/CommercePhoto'
import { CommerceState } from '../../components/commerce/CommerceView'
import { apiFetch } from '../../lib/api'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { marketText, formatPrice, marketButton, marketPrimary } from '../../lib/marketplace'

export default function ListingDetail() {
  const { id } = useParams()
  const { language } = useLanguage()
  const t = (key, params) => marketText(language, key, params)
  const [item, setItem] = useState(null)
  const [unavailableId, setUnavailableId] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/listings/${id}`, { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) { setItem({ id, data }); setUnavailableId(null) }
    }).catch(() => { if (!controller.signal.aborted) setUnavailableId(id) })
    return () => controller.abort()
  }, [id])
  if (unavailableId === id) return <CommerceState kind="error" action={<Link className={marketButton} to="/marketplace">{t('back')}</Link>}>{t('unavailable')}</CommerceState>
  if (item?.id !== id) return <CommerceState kind="loading">{t('loading')}</CommerceState>
  const listing = item.data
  const message = t('whatsappMessage', { title: listing.title }) + ' ' + window.location.href
  return <article className="min-w-0">
    <Link className="inline-flex min-h-11 items-center text-muted text-sm mb-5" to="/marketplace">{t('back')}</Link>
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12 items-start">
      <CommerceGallery key={id} photos={listing.photos} title={listing.title} fallback={t('noPhoto')} photoLabel={number => t('photoAlt', { number })} />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-v2-muted"><span className="inline-flex items-center gap-1.5"><WorkspaceIcon name="pets" className="size-4" />{recordText(language, listing.species)}</span><span className="inline-flex min-w-0 items-center gap-1.5"><WorkspaceIcon name="location" className="size-4 shrink-0" /><bdi className="wrap-anywhere">{listing.location}</bdi></span></p>
        <h1 className="v2-title mt-3 md:text-[clamp(2.25rem,3.75vw,3.25rem)] md:leading-[1.06] wrap-anywhere">{listing.title}</h1>
        <p className="my-5 inline-block rounded-xl bg-v2-honey px-3 py-1.5 text-xl font-semibold text-v2-ink"><bdi>{formatPrice(listing.price, language)}</bdi></p>
        <dl className="grid grid-cols-2 gap-5 py-5 border-y border-line">
          {['breed', 'age'].map(field => <div key={field}><dt className="text-muted text-sm">{t(field)}</dt><dd className="mt-1 wrap-anywhere">{listing[field] ?? t('unknown')}</dd></div>)}
        </dl>
        <h2 className="v2-heading text-xl mt-7">{t('details')}</h2><p className="mt-3 whitespace-pre-wrap wrap-anywhere leading-relaxed">{listing.description}</p>
        <section className="v2-panel mt-7">
          <h2 className="v2-heading text-xl">{t('contact')}</h2>
          {listing.status === 'SOLD' ? <p role="status" className="mt-3 text-muted">{t('soldHint')}</p> : <>
            <div className="flex flex-wrap gap-3 mt-4 [&>a]:flex-1 [&>a]:min-w-36">
              <a className={marketPrimary} href={`tel:${listing.phone}`}><WorkspaceIcon name="phone" className="size-4" />{t('call')}</a>
              <a className={marketButton} href={`https://wa.me/${listing.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{t('message')}</a>
            </div>
            <p className="mt-4 text-sm text-muted"><bdi>{listing.phone}</bdi></p>
          </>}
          <p className="text-muted text-sm leading-relaxed mt-5">{t('sellerEntered')}</p>
        </section>
      </div>
    </div>
  </article>
}

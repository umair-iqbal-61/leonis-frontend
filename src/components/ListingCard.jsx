import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import { marketText, formatPrice } from '../lib/marketplace'
import WorkspaceIcon from './WorkspaceIcon'
import CommercePhoto from './commerce/CommercePhoto'

export default function ListingCard({ item, owner = false }) {
  const { language } = useLanguage()
  const t = key => marketText(language, key)
  return <article className="min-w-0">
    <Link to={owner ? `/marketplace/mine/${item.id}` : `/marketplace/${item.id}`}
      className="v2-clickable-card group block h-full rounded-2xl border border-v2-line bg-v2-surface p-1 hover:border-v2-control">
      <CommercePhoto src={item.photos[0]?.url} fallback={t('noPhoto')} lazy fit="object-contain sm:object-cover" className="v2-card-media aspect-[4/3] rounded-xl" />
      <div className="px-2.5 pb-3 pt-3 sm:px-3">
        <h2 className="v2-heading text-xl wrap-anywhere group-hover:text-v2-accent sm:text-2xl">{item.title}</h2>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 space-y-1 text-sm text-v2-muted">
            <p className="flex items-start gap-1.5"><WorkspaceIcon name="pets" className="mt-0.5 size-4 shrink-0 text-v2-accent" /><span className="wrap-anywhere">{recordText(language, item.species)}{item.age != null && <> · <bdi>{recordText(language, 'yearsOld', { value: item.age })}</bdi></>}</span></p>
            <p className="flex items-start gap-1.5"><WorkspaceIcon name="location" className="mt-0.5 size-4 shrink-0 text-v2-accent" /><bdi className="wrap-anywhere">{item.location}</bdi></p>
          </div>
          <span className="rounded-lg bg-v2-honey px-2.5 py-1 text-sm font-semibold text-v2-ink wrap-anywhere"><bdi>{formatPrice(item.price, language)}</bdi></span>
        </div>
        {(owner || item.status === 'SOLD') && <p className="mt-3 border-t border-v2-line pt-2 text-sm font-medium text-v2-muted">{t(item.status)}</p>}
      </div>
    </Link>
  </article>
}

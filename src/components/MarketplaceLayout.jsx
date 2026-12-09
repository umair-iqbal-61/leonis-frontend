import { Link, useLocation } from 'react-router-dom'
import Dashboard from '../pages/Dashboard'
import PublicLayout from './PublicLayout'
import WorkspaceIcon from './WorkspaceIcon'
import { CommerceHeading, CommerceNav } from './commerce/CommerceView'
import { useLanguage } from '../hooks/useLanguage'
import { marketText } from '../lib/marketplace'

export default function MarketplaceLayout({ session, setSession, children }) {
  const { language } = useLanguage()
  const { pathname } = useLocation()
  const t = key => marketText(language, key)
  const browse = pathname === '/marketplace' || pathname === '/marketplace/'
  const mine = pathname === '/marketplace/mine' || pathname === '/marketplace/mine/'
  const content = <div className="mx-auto grid min-w-0 max-w-300 gap-5 sm:gap-6">
    {(browse || mine) && <CommerceHeading title={t(mine ? 'myListings' : 'marketplace')} description={browse ? t('browseIntro') : undefined}>
      <Link className="v2-primary w-full text-sm sm:w-auto" to="/marketplace/new">
        <WorkspaceIcon name="plus" className="size-4" />{t('newListing')}
      </Link>
    </CommerceHeading>}
    <CommerceNav label={t('marketplace')} links={[
      { path: '/marketplace', title: t('marketplace'), icon: 'marketplace' },
      { path: session ? '/marketplace/mine' : '/login', title: t('myListings'), icon: 'tag', end: !session },
    ]} />
    {children}
  </div>
  return session ? <Dashboard setSession={setSession}>{content}</Dashboard>
    : <PublicLayout commerce><div className="px-4 py-6 md:px-6 md:py-10">{content}</div></PublicLayout>
}

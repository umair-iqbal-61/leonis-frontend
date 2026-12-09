import { Link } from 'react-router-dom'
import DarkModeToggle from './DarkModeToggle'
import WorkspaceIcon from './WorkspaceIcon'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import { marketText } from '../lib/marketplace'
import { storeText } from '../lib/store'

export default function AppHeader({ children, compact }) {
  const { language, setLanguage } = useLanguage()
  const t = key => recordText(language, key)
  const links = <>
    <Link className="inline-flex min-h-11 items-center gap-2 hover:text-v2-accent" to="/marketplace">
      <WorkspaceIcon name="marketplace" className="size-4" />{marketText(language, 'marketplace')}
    </Link>
    <Link className="inline-flex min-h-11 items-center gap-2 hover:text-v2-accent" to="/store">
      <WorkspaceIcon name="store" className="size-4" />{storeText(language, 'store')}
    </Link>
  </>
  return (
    <header className="sticky top-0 z-20 border-b border-v2-line bg-v2-surface">
      <nav className="mx-auto flex max-w-330 flex-wrap items-center justify-between gap-x-4 gap-y-0 px-3 sm:px-6 md:flex-nowrap md:px-8" aria-label={t('mainNavigation')}>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 py-2 font-v2-ui text-[25px] font-bold tracking-[-.06em] md:text-[29px]" dir="ltr" aria-label={t('brandHome')}>
          <span className="grid size-8 place-items-center rounded-lg bg-[#6d28d9] text-[24px] leading-none text-white md:size-9" aria-hidden="true">✳</span>
          <span>leonis<span className="text-[#6d28d9] dark:text-[#c4b5fd]">.</span></span>
        </Link>
        {!compact && <div className="order-last flex w-full flex-wrap gap-x-5 border-t border-v2-line text-sm font-medium text-v2-muted md:order-0 md:w-auto md:gap-x-7 md:border-0">{links}</div>}
        <div className="flex min-w-0 items-center gap-1 py-2 sm:gap-2 md:py-3">
          <label className="sr-only" htmlFor="workspace-language">{t('language')}</label>
          <select id="workspace-language" className="v2-action w-15 px-1.5 text-sm sm:w-21 sm:px-2" value={language}
            onChange={event => setLanguage(event.target.value)}>
            <option value="en" lang="en" aria-label="English">EN</option>
            <option value="ur" lang="ur">اردو</option>
          </select>
          <DarkModeToggle />
          {children}
        </div>
      </nav>
    </header>
  )
}

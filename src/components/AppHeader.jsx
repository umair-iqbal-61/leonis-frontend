import { Link, NavLink } from 'react-router-dom'
import DarkModeToggle from './DarkModeToggle'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import { marketText } from '../lib/marketplace'
import { storeText } from '../lib/store'
import { barnText } from '../lib/barn'
import WorkspaceSwitcher from './WorkspaceSwitcher'
import { useWorkspace } from '../hooks/useWorkspace'
import { settingsText } from '../lib/settingsLanguage'

export default function AppHeader({ home = '/', children }) {
  const { language, setLanguage } = useLanguage()
  const { activeWorkspace } = useWorkspace()
  const t = key => recordText(language, key)
  return (
    <header className="sticky top-0 z-20 border-b border-line glass-header">
      <nav className="flex items-center justify-between gap-3 max-w-300 mx-auto py-4 px-6 max-md:py-3 max-md:px-4 max-md:gap-2 max-[360px]:px-3" aria-label={t('mainNavigation')}>
        <Link to={home} className="inline-flex items-center gap-2.5 min-h-11 text-ink font-sans text-[29px] font-bold tracking-[-1.5px]
              max-md:text-[25px] max-md:gap-[7px] [&:lang(ur)]:tracking-normal" dir="ltr" aria-label={t(home !== '/' ? 'animalsHome' : 'brandHome')}>
          <span className="grid place-items-center w-9 h-9 rounded-xl text-[#fff] bg-action text-[27px] leading-[1] max-md:w-7.5
              max-md:h-7.5 max-md:rounded-[10px] max-md:text-[24px] max-[360px]:hidden" aria-hidden="true">✳</span>
          <span>leonis<span className="text-accent">.</span></span>
        </Link>
        <div className="flex items-center gap-2 max-md:gap-1.5">
          {home === '/' && <>
            <label className="sr-only" htmlFor="workspace-language">{t('language')}</label>
            <select id="workspace-language" className="inline-flex items-center justify-center gap-2 min-w-11 min-h-11 py-2.5 px-[17px] rounded-control text-[14px]
                font-semibold leading-[1.4] cursor-pointer transition-[background-color,border-color,box-shadow,transform]
                duration-[160ms] ease-[ease] text-ink disabled:opacity-[0.55] disabled:cursor-wait
                max-w-27.5 ps-3 pe-6 hover:bg-surface hover:shadow-[inset_0_1px_0_#ffffff55,0_5px_14px_#27233512] max-md:max-w-20 max-md:w-20 max-md:ps-2
                max-md:pe-4.5 max-md:text-[16px] glass" value={language}
              onChange={event => setLanguage(event.target.value)}>
              <option value="en" lang="en" aria-label="English">EN</option>
              <option value="ur" lang="ur">اردو</option>
            </select>
            <DarkModeToggle />
          </>}
          {children}
        </div>
      </nav>
      <div className="max-w-300 mx-auto flex flex-wrap gap-x-4 md:gap-x-6 px-4 md:px-6 text-sm border-t border-line">
        {home !== '/' && <WorkspaceSwitcher />}
        {home !== '/' && activeWorkspace === 'LIVESTOCK' && <Link className="min-h-11 inline-flex items-center text-muted hover:text-accent" to="/barns">{barnText(language, 'barns')}</Link>}
        {home !== '/' && <NavLink className={({ isActive }) => `min-h-11 inline-flex items-center hover:text-accent ${isActive ? 'font-semibold text-accent' : 'text-muted'}`} to="/reminders">{t('Reminders')}</NavLink>}
        {home !== '/' && <NavLink className={({ isActive }) => `min-h-11 inline-flex items-center hover:text-accent ${isActive ? 'font-semibold text-accent' : 'text-muted'}`} to="/settings">{settingsText(language, 'title')}</NavLink>}
        <Link className="min-h-11 inline-flex items-center text-muted hover:text-accent" to="/marketplace">{marketText(language, 'marketplace')}</Link>
        <Link className="min-h-11 inline-flex items-center text-muted hover:text-accent" to="/store">{storeText(language, 'store')}</Link>
      </div>
    </header>
  )
}

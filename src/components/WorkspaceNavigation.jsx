import { useId, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useWorkspace } from '../hooks/useWorkspace'
import { barnText } from '../lib/barn'
import { marketText } from '../lib/marketplace'
import { recordText } from '../lib/recordLanguage'
import { settingsText } from '../lib/settingsLanguage'
import { storeText } from '../lib/store'
import { workspaceText } from '../lib/workspace'
import WorkspaceIcon from './WorkspaceIcon'
import WorkspaceSwitcher from './WorkspaceSwitcher'

function Brand({ home, label, rail = false, onClick }) {
  return (
    <Link to={home} aria-label={label} onClick={onClick} dir="ltr"
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-lg ${rail ? 'justify-center xl:justify-start' : ''}`}>
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#6d28d9] text-[24px] leading-none text-white">✳</span>
      <span aria-hidden="true" className={`font-v2-ui text-[25px] leading-none font-bold tracking-[-.07em] ${rail ? 'hidden xl:inline' : ''}`}>
        leonis<span className="text-[#6d28d9] dark:text-[#c4b5fd]">.</span>
      </span>
    </Link>
  )
}

function NavigationLink({ item, rail, onClick }) {
  return (
    <NavLink to={item.path} onClick={onClick}
      title={rail ? item.label : undefined}
      className={({ isActive }) => `v2-nav-state flex min-h-11 items-center gap-3 rounded-xl text-sm font-medium
        ${rail ? 'justify-center xl:justify-start xl:px-3' : 'px-3'}
        ${isActive ? 'bg-v2-selected text-v2-selected-ink font-semibold shadow-(--leonis-shadow-sm)' : 'text-v2-muted hover:bg-v2-muted-surface hover:text-v2-ink'}`}>
      <WorkspaceIcon name={item.icon} className="size-5 shrink-0 text-v2-accent" />
      <span className={rail ? 'sr-only xl:not-sr-only' : ''}>{item.label}</span>
    </NavLink>
  )
}

export default function WorkspaceNavigation({ onLogout }) {
  const { language } = useLanguage()
  const { home, activeWorkspace } = useWorkspace()
  const t = key => recordText(language, key)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const drawerId = useId()
  const [open, setOpen] = useState(false)
  const isLivestock = activeWorkspace === 'LIVESTOCK'
  const items = [
    ...(isLivestock ? [
      { path: '/livestock', icon: 'cattle', label: workspaceText(language, 'LIVESTOCK') },
      { path: '/barns', icon: 'barn', label: barnText(language, 'barns') },
    ] : [{ path: '/pets', icon: 'pets', label: workspaceText(language, 'petsNav') }]),
    { path: '/reminders', icon: 'reminders', label: t('Reminders') },
    { path: '/marketplace', icon: 'marketplace', label: marketText(language, 'marketplace') },
    { path: '/store', icon: 'store', label: storeText(language, 'store') },
  ]
  const settings = { path: '/settings', icon: 'settings', label: settingsText(language, 'title') }
  const closeDrawer = () => dialogRef.current?.close()

  function showDrawer() {
    dialogRef.current.showModal()
    closeRef.current.focus()
    setOpen(true)
  }

  function keepFocusInDrawer(event) {
    if (event.key !== 'Tab') return
    const controls = event.currentTarget.querySelectorAll('a[href], button:not(:disabled), select:not(:disabled)')
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function menuButton(className) {
    return <button type="button" className={className} onClick={showDrawer} aria-label={t('openNavigation')}
      aria-haspopup="dialog" aria-expanded={open} aria-controls={drawerId}>
      <WorkspaceIcon name="menu" />
    </button>
  }

  function logoutButton(rail = false) {
    return <button type="button" onClick={onLogout} title={rail ? t('logout') : undefined}
      className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl text-sm font-medium text-v2-muted hover:bg-v2-muted-surface
        ${rail ? 'justify-center xl:justify-start xl:px-3' : 'px-3'}`}>
      <WorkspaceIcon name="logout" className="size-5 shrink-0 rtl:rotate-180" />
      <span className={rail ? 'sr-only xl:not-sr-only' : ''}>{t('logout')}</span>
    </button>
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-svh self-start min-w-0 flex-col overflow-y-auto border-e border-v2-line bg-v2-surface px-2.5 py-5 md:flex xl:px-4 xl:py-9">
        <div className="grid gap-3 xl:px-2">
          <Brand home={home} label={t('animalsHome')} rail />
          {menuButton('mx-auto grid size-11 cursor-pointer place-items-center rounded-xl text-v2-muted hover:bg-v2-muted-surface xl:hidden')}
        </div>
        <nav aria-label={t('mainNavigation')} className="mt-5 flex grow flex-col gap-2 xl:mt-11">
          {items.map(item => <NavigationLink key={item.path} item={item} rail />)}
          <div className="mt-auto grid gap-2 border-t border-v2-line pt-5">
            <div className="hidden xl:block"><WorkspaceSwitcher /></div>
            <NavigationLink item={settings} rail />
            {logoutButton(true)}
          </div>
        </nav>
      </aside>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-v2-line bg-v2-surface px-(--leonis-gutter) md:hidden">
        <Brand home={home} label={t('animalsHome')} />
        {menuButton('grid size-11 cursor-pointer place-items-center rounded-xl text-v2-ink hover:bg-v2-muted-surface')}
      </header>
      <dialog ref={dialogRef} id={drawerId} data-workspace-drawer aria-label={t('mainNavigation')}
        onClose={() => setOpen(false)} onKeyDown={keepFocusInDrawer}
        onClick={event => { if (event.target === event.currentTarget) closeDrawer() }}
        className="v2-drawer-motion fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-none w-[min(21rem,calc(100vw-2rem))] max-w-none bg-v2-surface p-0 text-v2-ink">
        <div className="flex min-h-full flex-col p-5">
          <div className="flex items-center justify-between gap-3">
            <Brand home={home} label={t('animalsHome')} onClick={closeDrawer} />
            <button type="button" ref={closeRef} aria-label={t('close')} onClick={closeDrawer}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-v2-muted-surface">
              <WorkspaceIcon name="close" />
            </button>
          </div>
          <nav aria-label={t('mainNavigation')} className="mt-6 grid gap-2">
            {items.map(item => <NavigationLink key={item.path} item={item} onClick={closeDrawer} />)}
            <NavigationLink item={settings} onClick={closeDrawer} />
          </nav>
          <div className="mt-auto grid gap-3 pt-8">
            <WorkspaceSwitcher onNavigate={closeDrawer} />
            {logoutButton()}
          </div>
        </div>
      </dialog>
    </>
  )
}

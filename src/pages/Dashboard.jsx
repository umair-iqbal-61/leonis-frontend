import SkipLink from '../components/SkipLink'
import WorkspaceNavigation from '../components/WorkspaceNavigation'
import { useLanguage } from '../hooks/useLanguage'

export default function Dashboard({ setSession, children }) {
  const { language } = useLanguage()

  function logout() {
    localStorage.removeItem('token')
    setSession(false)
  }

  return (
    <div className="v2-shell min-h-svh bg-v2-canvas font-v2-ui text-v2-ink md:grid md:grid-cols-[var(--leonis-sidebar)_minmax(0,1fr)]
      [&:lang(ur)]:font-urdu [&:lang(ur)]:leading-[1.8] [&:lang(ur)]:[&_:is(h1,h2)]:tracking-normal" lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <SkipLink target="workspace-content" workspace />
      <WorkspaceNavigation onLogout={logout} />
      <main id="workspace-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-(--leonis-content-max)
        scroll-mt-20 px-(--leonis-gutter) pt-7 pb-16 md:pt-10 xl:pt-14">
        {children}
      </main>
    </div>
  )
}

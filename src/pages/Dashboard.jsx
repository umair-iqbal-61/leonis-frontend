import WorkspaceNavigation from '../components/WorkspaceNavigation'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function Dashboard({ setSession, children }) {
  const { language } = useLanguage()

  function logout() {
    localStorage.removeItem('token')
    setSession(false)
  }

  return (
    <div className="v2-shell min-h-svh bg-v2-canvas font-v2-ui text-v2-ink md:grid md:grid-cols-[var(--leonis-sidebar)_minmax(0,1fr)]
      [&:lang(ur)]:font-urdu [&:lang(ur)]:leading-[1.8] [&:lang(ur)]:[&_:is(h1,h2)]:tracking-normal
      motion-reduce:[&_*]:[transition-duration:0.01ms]! motion-reduce:[&_*]:[animation-duration:0.01ms]!
      motion-reduce:[&_*]:[scroll-behavior:auto]!" lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <a className="fixed -top-25 start-4 z-50 rounded-lg bg-v2-surface p-3 focus:top-2" href="#workspace-content">
        {recordText(language, 'skipContent')}
      </a>
      <WorkspaceNavigation onLogout={logout} />
      <main id="workspace-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-(--leonis-content-max)
        scroll-mt-20 px-(--leonis-gutter) pt-7 pb-16 md:pt-10 xl:pt-14">
        {children}
      </main>
    </div>
  )
}

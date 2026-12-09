import { Link } from 'react-router-dom'
import AppHeader from './AppHeader'
import { useLanguage } from '../hooks/useLanguage'
import { marketText } from '../lib/marketplace'
import { storeText } from '../lib/store'
import { recordText } from '../lib/recordLanguage'

export default function PublicLayout({ children, showLogin = true, compact = false }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  return (
    <div className="v2-shell min-h-svh bg-v2-canvas font-v2-ui text-v2-ink [&:lang(ur)]:font-urdu [&:lang(ur)]:leading-[1.8]
      motion-reduce:[&_*]:[transition-duration:0ms]! motion-reduce:[&_*]:[animation-duration:0ms]!
      motion-reduce:[&_*]:[scroll-behavior:auto]!" lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <a className="fixed -top-25 start-4 z-50 rounded-lg bg-v2-surface p-3 focus:top-2" href="#public-content">{t('skipContent')}</a>
      <AppHeader compact={compact}>{showLogin && <Link className="v2-action px-2 text-sm sm:px-4" to="/login">{t('login')}</Link>}</AppHeader>
      <main id="public-content" tabIndex={-1} className="scroll-mt-30">{children}</main>
      {compact && <footer className="mx-auto flex max-w-132 flex-wrap justify-center gap-x-5 px-4 pb-6 text-sm text-v2-muted">
        <Link className="inline-flex min-h-11 items-center hover:underline" to="/marketplace">{marketText(language, 'marketplace')}</Link>
        <Link className="inline-flex min-h-11 items-center hover:underline" to="/store">{storeText(language, 'store')}</Link>
      </footer>}
    </div>
  )
}

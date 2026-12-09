import { Component } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

function ErrorFallback({ onRetry }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  return (
    <main lang={language} dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="v2-shell grid min-h-svh place-items-center bg-v2-canvas px-5 py-12 font-v2-ui text-v2-ink [&:lang(ur)]:font-urdu">
      <div className="v2-panel w-full max-w-125 text-center">
        <p className="mb-5 font-v2-ui text-3xl font-bold tracking-tight" dir="ltr">leonis<span className="text-[#6d28d9] dark:text-[#c4b5fd]">.</span></p>
        <h1 className="v2-title">{t('screenError')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-v2-muted">{t('refreshHint')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetry} className="v2-action text-sm">{t('tryAgain')}</button>
          <a href="/dashboard" className="v2-primary text-sm">{t('goDashboard')}</a>
        </div>
      </div>
    </main>
  )
}

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={() => this.setState({ hasError: false })} />
    }
    return this.props.children
  }
}

import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function SkipLink({ target, workspace = false }) {
  const { language } = useLanguage()
  return <a href={`#${target}`} className={`pointer-events-none fixed start-4 z-50 max-w-[calc(100%-2rem)] -translate-y-[calc(100%+5rem)] opacity-0
    rounded-lg border border-v2-control bg-v2-surface px-4 py-3 text-sm text-v2-ink focus:pointer-events-auto focus:translate-y-0 focus:opacity-100
    ${workspace ? 'top-[calc(var(--leonis-topbar)+.5rem)] md:start-[calc(var(--leonis-sidebar)+var(--leonis-gutter))] md:top-2' : 'top-2'}`}>
    {recordText(language, 'skipContent')}
  </a>
}

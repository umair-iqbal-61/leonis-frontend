import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function NotFound({ home }) {
  const { language } = useLanguage()
  return <section className="mx-auto max-w-150 px-6 py-16 text-ink">
    <h1 className="text-3xl font-semibold">{recordText(language, 'pageNotFound')}</h1>
    <Link to={home} className="mt-6 inline-flex min-h-11 items-center text-accent underline">
      {recordText(language, 'backToHome')}
    </Link>
  </section>
}

import WorkspaceIcon from '../components/WorkspaceIcon'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function NotFound({ home }) {
  const { language } = useLanguage()
  return <section className="v2-panel mx-auto my-12 grid w-[calc(100%-2rem)] max-w-125 justify-items-start gap-4">
    <span className="grid size-11 place-items-center rounded-xl bg-v2-honey text-v2-accent"><WorkspaceIcon name="records" /></span>
    <h1 className="v2-title">{recordText(language, 'pageNotFound')}</h1>
    <Link to={home} className="v2-primary text-sm">
      {recordText(language, 'backToHome')}
    </Link>
  </section>
}

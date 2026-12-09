import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import PetCard from '../../components/PetCard'
import WorkspaceIcon from '../../components/WorkspaceIcon'
import { useLanguage } from '../../hooks/useLanguage'
import { recordText } from '../../lib/recordLanguage'
import { barnText } from '../../lib/barn'
import { workspaceText } from '../../lib/workspace'

export default function PetList({ workspace = 'PETS' }) {
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { language } = useLanguage()
  const t = (key, parameters) => recordText(language, key, parameters)
  const livestock = workspace === 'LIVESTOCK'
  const w = key => workspaceText(language, key)
  const visiblePets = pets.filter(pet => (pet.species === 'dairy-cattle') === livestock)
  const addPath = livestock ? '/livestock/add' : '/pets/add'
  const addLabel = w(livestock ? 'addCattle' : 'addPet')
  const empty = !loading && !error && !visiblePets.length

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/pets', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setPets(data) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  return (
    <section className="grid gap-6 md:gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4 relative isolate px-1 py-4 md:py-6">
        <div>
          <h1 className="v2-title flex flex-wrap items-center gap-x-3 xl:text-(length:--leonis-type-greeting) xl:leading-(--leonis-leading-greeting)">
            {w(livestock ? 'yourCattle' : 'yourPets')}
            <WorkspaceIcon name={livestock ? 'cattle' : 'pets'} className="size-7 shrink-0 text-v2-accent" />
          </h1>
          {!loading && !error && visiblePets.length > 0 && (
            <p className="mt-1 text-sm text-v2-muted">{t(visiblePets.length === 1 ? 'animalCountSingle' : 'animalCount', { value: visiblePets.length })}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {livestock && <Link className="v2-action text-sm" to="/barns"><WorkspaceIcon name="barn" className="size-4" />{barnText(language, 'barns')}</Link>}
          {!empty && <Link to={addPath} className="v2-primary text-sm">
          <WorkspaceIcon name="plus" className="size-4 shrink-0" />{addLabel}
          </Link>}
        </div>
      </header>
      {loading && <div role="status" className="v2-panel min-h-36 text-v2-muted">{t('load')}</div>}
      {error && (
        <div className="v2-panel max-w-xl">
          <p role="alert" className="text-v2-danger wrap-anywhere">{error}</p>
          <button type="button" className="v2-action mt-4 text-sm" onClick={() => {
            setError('')
            setLoading(true)
            setAttempt(value => value + 1)
          }}>{t('tryAgain')}</button>
        </div>
      )}
      {empty && (
        <div className="v2-panel grid min-h-66 content-center justify-items-center gap-4 text-center">
          <span className="grid size-13 place-items-center rounded-2xl bg-v2-honey text-v2-accent"><WorkspaceIcon name={livestock ? 'cattle' : 'pets'} /></span>
          <div>
            <h2 className="v2-heading">{w(livestock ? 'emptyCattle' : 'emptyPets')}</h2>
            <p className="mt-1 text-sm text-v2-muted">{w(livestock ? 'cattleIntro' : 'petIntro')}</p>
          </div>
          <Link to={addPath} className="v2-primary text-sm">
            <WorkspaceIcon name="plus" className="size-4 shrink-0" />{addLabel}
          </Link>
        </div>
      )}
      {!loading && !error && visiblePets.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] items-stretch gap-(--leonis-grid-gap)
          sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))] [&>a:only-child]:max-w-105">
          {visiblePets.map((pet, index) => <PetCard key={pet.id} pet={pet} language={language} eager={index === 0} />)}
        </div>
      )}
    </section>
  )
}

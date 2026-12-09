import { useWeightReadings } from '../../hooks/useWeightReadings'
import { formatWeight } from '../../lib/weight'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiFetch } from '../../lib/api'
import { recordText } from '../../lib/recordLanguage'
import { workspaceText } from '../../lib/workspace'
import { useLanguage } from '../../hooks/useLanguage'
import SpeciesGuide from '../../components/tracking/SpeciesGuide'
import DairyRecords from '../../components/tracking/DairyRecords'
import RecordQuality from '../../components/tracking/RecordQuality'
import MealLog from '../../components/tracking/MealLog'
import WeightLog from '../../components/tracking/WeightLog'
import VetVisits from '../../components/tracking/VetVisits'
import VaccinationRecords from '../../components/tracking/VaccinationRecords'
import Reminders from '../../components/tracking/Reminders'
import PhotoGallery from '../../components/tracking/PhotoGallery'
import PetProfileActions from '../../components/PetProfileActions'
import PetRecentRecords from '../../components/PetRecentRecords'
import PetImage from '../../components/PetImage'
import WorkspaceIcon from '../../components/WorkspaceIcon'

const Chat = lazy(() => import('../../components/Chat'))
const WeightChart = lazy(() => import('../../components/tracking/WeightChart'))

const careViews = [
  { tab: 'Meals', icon: 'meal', tint: 'bg-v2-honey text-v2-ink' },
  { tab: 'Weight', icon: 'scale', tint: 'bg-v2-lavender text-v2-lavender-ink' },
  { tab: 'Vet Visits', icon: 'vet', tint: 'bg-v2-honey text-v2-ink' },
  { tab: 'vaccinations', icon: 'vaccine', tint: 'bg-v2-lavender text-v2-lavender-ink' },
]
const careSections = ['Meals', 'Weight', 'Chart', 'Vet Visits', 'vaccinations']
const sectionIcons = { Reminders: 'reminders', Photos: 'photo', 'AI Chat': 'spark', guide: 'book' }
const otherSections = ['quality', 'Reminders', 'Photos', 'AI Chat', 'guide']

export default function PetDetail() {
  const { id } = useParams()
  return <PetProfile key={id} id={id} />
}

function PetProfile({ id }) {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = (key, parameters) => recordText(language, key, parameters)
  const [pet, setPet] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('Overview')
  const [startAdding, setStartAdding] = useState(false)
  const [weightRevision, setWeightRevision] = useState(0)
  const avatarRef = useRef()
  const contentRef = useRef(null)
  const weightReadings = useWeightReadings(id, weightRevision, Boolean(pet) && ['Overview', 'Chart'].includes(activeTab))
  const refreshWeightChart = () => setWeightRevision(value => value + 1)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/pets/${id}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setPet(data) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [id, attempt])

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const body = new FormData()
    body.append('photo', file)
    setUploading(true)
    setError('')
    try {
      const { data } = await apiFetch(`/pets/${id}/avatar`, { method: 'POST', body })
      setPet(current => ({ ...current, avatarUrl: data.avatarUrl }))
    } catch (error) {
      setError(error.code === 'INVALID_PET_IMAGE' ? t('invalidPetImage') : error.message)
    } finally {
      setUploading(false)
      if (avatarRef.current) avatarRef.current.value = ''
    }
  }

  async function handleAvatarRemoval() {
    if (!window.confirm(t('confirmAvatarRemoval'))) return
    setUploading(true)
    setError('')
    try {
      await apiFetch(`/pets/${id}/avatar`, { method: 'DELETE' })
      setPet(current => ({ ...current, avatarUrl: null }))
    } catch (error) {
      setError(error.message)
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(t('confirmDeleteAnimal', { name: pet.name }))) return
    try {
      await apiFetch(`/pets/${id}`, { method: 'DELETE' })
      navigate('/dashboard')
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) return <p role="status" className="v2-panel min-h-36 text-v2-muted">{t('load')}</p>
  if (!pet) return (
    <div className="v2-panel max-w-xl">
      <p role="alert" className="text-v2-danger wrap-anywhere">{error || t('error')}</p>
      <button type="button" className="v2-action mt-4 text-sm" onClick={() => {
        setError('')
        setLoading(true)
        setAttempt(value => value + 1)
      }}>{t('tryAgain')}</button>
    </div>
  )

  const livestock = pet.species === 'dairy-cattle'
  const extras = livestock ? [...otherSections, 'dairy'] : otherSections
  const visibleTabs = ['Overview', ...careSections, ...extras]
  const label = tab => t(tab === 'Weight' ? 'weightLog' : tab)
  const details = [
    { label: 'age', value: pet.age != null ? t('yearsOld', { value: pet.age }) : t('missing') },
    { label: 'gender', value: pet.gender ? t(pet.gender) : t('missing') },
    { label: 'weight', value: pet.weight != null ? `${formatWeight(pet.weight, language)} ${t('kg')}` : t('missing') },
  ]

  function selectRecord(tab, add = false) {
    setStartAdding(add)
    setActiveTab(tab)
  }

  function openRecord(tab, add = false) {
    selectRecord(tab, add)
    contentRef.current?.focus()
  }

  const overview = activeTab === 'Overview'

  return (
    <article className={`grid min-w-0 ${overview ? 'gap-5' : 'gap-3 sm:gap-4'}`}>
      <Link to={livestock ? '/livestock' : '/pets'} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg text-sm font-medium text-v2-muted hover:text-v2-accent">
        <WorkspaceIcon name="arrow" className="size-4 rotate-180 rtl:rotate-0" />
        {workspaceText(language, livestock ? 'backCattle' : 'backPets')}
      </Link>

      {error && <p role="alert" className="rounded-xl border border-v2-line bg-v2-danger-surface px-4 py-3 text-v2-danger wrap-anywhere">{error}</p>}

      <header className={`grid min-w-0 items-center gap-3 rounded-3xl border border-v2-line bg-[color-mix(in_srgb,var(--leonis-honey)_65%,var(--leonis-surface))] p-3 shadow-(--leonis-shadow-sm)
        ${overview ? 'grid-cols-[min(36%,7.5rem)_minmax(0,1fr)] sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-x-6 xl:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto] xl:gap-x-8 xl:pe-6'
          : 'grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-x-4'}`}>
        <div className={`relative aspect-square overflow-hidden bg-v2-surface
          ${overview ? 'self-start rounded-2xl rounded-ee-3xl sm:row-span-2 sm:aspect-[4/3] sm:self-center xl:row-span-1' : 'rounded-xl'}`}>
          <PetImage species={pet.species} src={pet.avatarUrl} alt={pet.name} loading="eager" />
          {overview && <button type="button" onClick={() => avatarRef.current?.click()} disabled={uploading}
            className={`v2-glass ${pet.avatarUrl ? 'v2-glass-photo' : ''} absolute end-2 bottom-2 grid size-11 cursor-pointer place-items-center rounded-full border border-v2-control text-v2-ink focus-visible:outline-offset-0`}
            aria-label={t('changePhoto')}>
            <WorkspaceIcon name="camera" />
          </button>}
          <input ref={avatarRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label={t('changePhoto')} onChange={handleAvatarUpload} />
        </div>

        <div className="grid min-w-0 gap-3 sm:gap-4">
          <div>
            <h1 className={`wrap-anywhere ${overview ? 'v2-title xl:text-(length:--leonis-type-greeting) xl:leading-(--leonis-leading-greeting)' : 'v2-heading'}`}><bdi>{pet.name}</bdi></h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-v2-surface px-2.5 py-1 font-medium">
                <WorkspaceIcon name={pet.species === 'dairy-cattle' ? 'cattle' : 'pets'} className="size-4 shrink-0 text-v2-accent" />{t(pet.species)}
              </span>
              {pet.breed && <bdi className={`text-v2-muted wrap-anywhere ${overview ? '' : 'hidden md:inline'}`}>{pet.breed}</bdi>}
            </div>
          </div>
          {overview && <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm tabular-nums sm:gap-x-7">
            {details.map(({ label: key, value }) => (
              <div key={key}><dt className="text-xs text-v2-muted">{t(key)}</dt><dd className="mt-1 font-semibold"><bdi>{value}</bdi></dd></div>
            ))}
          </dl>}
        </div>
        <div className={`flex items-center justify-end gap-2 ${overview ? 'col-span-2 flex-wrap sm:col-span-1' : ''}`}>
          <Link to={`/pets/${id}/edit`} className={`v2-primary text-sm ${overview ? '' : 'max-sm:px-0!'}`}>
            <WorkspaceIcon name="edit" className="size-4 shrink-0" />
            <span className={overview ? '' : 'max-sm:sr-only'}>{t('editProfile')}</span>
          </Link>
          <PetProfileActions t={t} hasPhoto={Boolean(pet.avatarUrl)} uploading={uploading}
            onRemovePhoto={handleAvatarRemoval} onDelete={handleDelete} />
        </div>
        {uploading && <p role="status" className="col-span-full text-sm text-v2-muted">{t('saving')}</p>}
      </header>

      <div className="grid min-w-0 gap-2 xl:hidden">
        <label htmlFor="record-section" className="text-sm font-semibold">{t('records')}</label>
        <select id="record-section" className="min-h-11 w-full rounded-xl border border-v2-control bg-v2-surface px-3 text-base"
          value={activeTab} onChange={event => selectRecord(event.target.value)}>
          {visibleTabs.map(tab => <option key={tab} value={tab}>{label(tab)}</option>)}
        </select>
      </div>
      <nav aria-label={t('records')} className="hidden flex-wrap gap-1 rounded-2xl border border-v2-line bg-v2-surface p-2 xl:flex">
        {['Overview', 'careRecords', ...extras].map(tab => tab === 'careRecords' ? (
          <select key={tab} aria-label={t('careRecords')} aria-controls="record-content"
            value={careSections.includes(activeTab) ? activeTab : ''}
            onChange={event => selectRecord(event.target.value)}
            className="min-h-11 max-w-full cursor-pointer rounded-xl border border-v2-control bg-v2-surface px-3 text-sm font-medium text-v2-ink">
            <option value="" disabled>{t('careRecords')}</option>
            {careSections.map(view => <option key={view} value={view}>{label(view)}</option>)}
          </select>
        ) : (
          <button key={tab} type="button" aria-pressed={activeTab === tab} aria-controls="record-content"
            onClick={() => selectRecord(tab)}
            className="v2-nav-state inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-medium text-v2-muted hover:bg-v2-muted-surface hover:text-v2-ink
              aria-pressed:bg-v2-selected aria-pressed:font-semibold aria-pressed:text-v2-selected-ink">
            {sectionIcons[tab] && <WorkspaceIcon name={sectionIcons[tab]} className="size-4 shrink-0" />}
            {label(tab)}
          </button>
        ))}
      </nav>

      <div id="record-content" ref={contentRef} tabIndex={-1} role="region" aria-label={label(activeTab)}
        className={`min-w-0 scroll-mt-20 ${activeTab === 'Overview' ? 'grid gap-(--leonis-grid-gap)' : 'v2-panel'}`}>
        {activeTab === 'Overview' && (
          <>
            <div className="grid min-w-0 gap-(--leonis-grid-gap) xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <div className="v2-panel">
                <Suspense fallback={<p role="status" className="min-h-60 text-v2-muted">{t('load')}</p>}>
                  <WeightChart result={weightReadings} compact />
                </Suspense>
              </div>
              <div className="grid min-w-0 content-start gap-(--leonis-grid-gap)">
                <section className="v2-panel grid content-start gap-3">
                  <h2 className="v2-heading flex items-center gap-2.5"><WorkspaceIcon name="records" className="size-6 shrink-0 text-v2-accent" />{t('careRecords')}</h2>
                  <ul className="divide-y divide-v2-line">
                    {careViews.map(({ tab, icon, tint }) => (
                      <li key={tab}>
                        <button type="button" onClick={() => openRecord(tab)}
                          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-1 py-2 text-start text-sm font-medium hover:bg-v2-muted-surface">
                          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tint}`}><WorkspaceIcon name={icon} className="size-5" /></span>
                          <span className="grow">{label(tab)}</span>
                          <WorkspaceIcon name="arrow" className="size-4 shrink-0 text-v2-accent rtl:rotate-180" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => openRecord('quality')}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-v2-lavender px-3 text-start text-sm font-semibold text-v2-lavender-ink hover:underline">
                    <WorkspaceIcon name="quality" /><span className="grow">{t('quality')}</span><WorkspaceIcon name="arrow" className="size-4 shrink-0 rtl:rotate-180" />
                  </button>
                </section>
              </div>
            </div>
            <div className="grid min-w-0 items-start gap-(--leonis-grid-gap) xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <PetRecentRecords petId={id} language={language} weightReadings={weightReadings} onAdd={tab => openRecord(tab, true)} />
              {pet.notes && <section className="v2-panel shadow-(--leonis-shadow-sm)">
                <h2 className="v2-heading flex items-center gap-2.5"><WorkspaceIcon name="records" className="size-6 shrink-0 text-v2-accent" />{t('notes')}</h2>
                <p dir="auto" className="mt-3 rounded-xl bg-v2-muted-surface p-3 whitespace-pre-wrap text-sm text-v2-muted wrap-anywhere">{pet.notes}</p>
              </section>}
            </div>
          </>
        )}
        {activeTab === 'Meals' && <MealLog petId={id} startAdding={startAdding} />}
        {activeTab === 'Weight' && <WeightLog petId={id} startAdding={startAdding} onChange={refreshWeightChart} />}
        {activeTab === 'Chart' && (
          <Suspense fallback={<p role="status" className="min-h-60 text-v2-muted">{t('load')}</p>}>
            <WeightChart result={weightReadings} />
          </Suspense>
        )}
        {activeTab === 'Vet Visits' && <VetVisits petId={id} />}
        {activeTab === 'vaccinations' && <VaccinationRecords petId={id} language={language} />}
        {activeTab === 'quality' && <RecordQuality petId={id} petName={pet.name} language={language} />}
        {activeTab === 'Reminders' && <Reminders petId={id} />}
        {activeTab === 'Photos' && <PhotoGallery petId={id} />}
        {activeTab === 'AI Chat' && (
          <Suspense fallback={<p role="status" className="min-h-60 text-v2-muted">{t('load')}</p>}>
            <Chat pet={pet} />
          </Suspense>
        )}
        {activeTab === 'guide' && <SpeciesGuide pet={pet} language={language} />}
        {activeTab === 'dairy' && <DairyRecords petId={id} language={language} />}
      </div>
    </article>
  )
}

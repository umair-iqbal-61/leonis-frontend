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
import PetImage from '../../components/PetImage'
import WorkspaceIcon from '../../components/WorkspaceIcon'

const Chat = lazy(() => import('../../components/Chat'))
const WeightChart = lazy(() => import('../../components/tracking/WeightChart'))

const careViews = ['Meals', 'Weight', 'Vet Visits', 'vaccinations']
const careSections = ['Meals', 'Weight', 'Chart', 'Vet Visits', 'vaccinations']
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
  const [weightRevision, setWeightRevision] = useState(0)
  const avatarRef = useRef()
  const contentRef = useRef(null)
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

  function openRecord(tab) {
    setActiveTab(tab)
    contentRef.current?.focus()
  }

  return (
    <article className="v2-profile grid min-w-0 gap-5">
      <Link to={livestock ? '/livestock' : '/pets'} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg text-sm font-medium text-v2-muted hover:text-v2-accent">
        <WorkspaceIcon name="arrow" className="size-4 rotate-180 rtl:rotate-0" />
        {workspaceText(language, livestock ? 'backCattle' : 'backPets')}
      </Link>

      {error && <p role="alert" className="rounded-xl border border-v2-line bg-v2-danger-surface px-4 py-3 text-v2-danger wrap-anywhere">{error}</p>}

      <header className="grid min-w-0 grid-cols-[min(35%,7.5rem)_minmax(0,1fr)] items-center gap-4 rounded-3xl border border-v2-line bg-v2-surface p-4
        sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-x-6 sm:p-5 xl:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto] xl:p-6">
        <div className="relative aspect-square self-start overflow-hidden rounded-2xl bg-v2-honey sm:row-span-2 sm:aspect-[4/3] sm:self-center xl:row-span-1">
          <PetImage src={pet.avatarUrl} alt={pet.name} loading="eager" />
          <button type="button" onClick={() => avatarRef.current?.click()} disabled={uploading}
            className="absolute end-2 bottom-2 grid size-11 cursor-pointer place-items-center rounded-full border border-v2-control bg-v2-raised text-v2-ink hover:bg-v2-muted-surface focus-visible:outline-offset-0"
            aria-label={t('changePhoto')}>
            <WorkspaceIcon name="camera" />
          </button>
          <input ref={avatarRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label={t('changePhoto')} onChange={handleAvatarUpload} />
        </div>

        <div className="grid min-w-0 gap-3 sm:gap-4">
          <div>
            <h1 className="v2-title wrap-anywhere"><bdi>{pet.name}</bdi></h1>
            <p className="mt-1 text-sm text-v2-muted wrap-anywhere">
              {t(pet.species)}{pet.breed && <> · <bdi>{pet.breed}</bdi></>}
            </p>
          </div>
          <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm tabular-nums sm:gap-x-7">
            {details.map(({ label: key, value }) => (
              <div key={key}><dt className="text-xs text-v2-muted">{t(key)}</dt><dd className="mt-1 font-semibold"><bdi>{value}</bdi></dd></div>
            ))}
          </dl>
        </div>
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-v2-line pt-2 sm:col-span-1 sm:border-t-0 sm:pt-0 xl:w-fit xl:flex-col xl:items-end xl:gap-y-0">
          <Link to={`/pets/${id}/edit`} className="v2-primary text-sm">{t('editProfile')}</Link>
          {pet.avatarUrl && <button type="button" disabled={uploading} onClick={handleAvatarRemoval}
            className="min-h-11 cursor-pointer rounded-lg text-sm font-medium text-v2-muted hover:text-v2-ink hover:underline">{t('removeAvatar')}</button>}
          <button type="button" onClick={handleDelete}
            className="min-h-11 cursor-pointer rounded-lg text-sm font-medium text-v2-danger hover:underline">{t('deleteAnimal')}</button>
        </div>
        {uploading && <p role="status" className="col-span-full text-sm text-v2-muted">{t('saving')}</p>}
      </header>

      <div className="grid min-w-0 gap-2 lg:hidden">
        <label htmlFor="record-section" className="text-sm font-semibold">{t('records')}</label>
        <select id="record-section" className="min-h-11 w-full rounded-xl border border-v2-control bg-v2-surface px-3 text-base"
          value={activeTab} onChange={event => setActiveTab(event.target.value)}>
          {visibleTabs.map(tab => <option key={tab} value={tab}>{label(tab)}</option>)}
        </select>
      </div>
      <nav aria-label={t('records')} className="hidden flex-wrap gap-1 rounded-2xl border border-v2-line bg-v2-surface p-2 lg:flex">
        {['Overview', 'careRecords', ...extras].map(tab => tab === 'careRecords' ? (
          <select key={tab} aria-label={t('careRecords')} aria-controls="record-content"
            value={careSections.includes(activeTab) ? activeTab : ''}
            onChange={event => setActiveTab(event.target.value)}
            className="min-h-11 max-w-full cursor-pointer rounded-xl border border-v2-control bg-v2-surface px-3 text-sm font-medium text-v2-ink">
            <option value="" disabled>{t('careRecords')}</option>
            {careSections.map(view => <option key={view} value={view}>{label(view)}</option>)}
          </select>
        ) : (
          <button key={tab} type="button" aria-pressed={activeTab === tab} aria-controls="record-content"
            onClick={() => setActiveTab(tab)}
            className="min-h-11 cursor-pointer rounded-xl px-3 text-sm font-medium text-v2-muted hover:bg-v2-muted-surface hover:text-v2-ink
              aria-pressed:bg-v2-selected aria-pressed:font-semibold aria-pressed:text-v2-selected-ink">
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
                  <WeightChart petId={id} revision={weightRevision} />
                </Suspense>
              </div>
              <div className="grid min-w-0 content-start gap-(--leonis-grid-gap)">
                <section className="v2-panel grid content-start gap-3">
                  <h2 className="v2-heading">{t('careRecords')}</h2>
                  <ul className="divide-y divide-v2-line">
                    {careViews.map(tab => (
                      <li key={tab}>
                        <button type="button" onClick={() => openRecord(tab)}
                          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-1 py-2 text-start text-sm font-medium hover:bg-v2-muted-surface">
                          <WorkspaceIcon name={tab === 'Weight' ? 'chart' : 'records'} className="size-4 shrink-0 text-v2-accent" />
                          <span className="grow">{label(tab)}</span>
                          <WorkspaceIcon name="arrow" className="size-4 shrink-0 text-v2-accent rtl:rotate-180" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => openRecord('quality')}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-v2-lavender px-3 text-start text-sm font-semibold text-v2-lavender-ink hover:underline">
                    {t('quality')}<WorkspaceIcon name="arrow" className="size-4 shrink-0 rtl:rotate-180" />
                  </button>
                </section>
                {pet.notes && <section className="v2-panel">
                  <h2 className="v2-heading">{t('notes')}</h2>
                  <p dir="auto" className="mt-2 whitespace-pre-wrap text-sm text-v2-muted wrap-anywhere">{pet.notes}</p>
                </section>}
              </div>
            </div>
            <div className="grid min-w-0 gap-(--leonis-grid-gap) xl:grid-cols-2">
              <div className="v2-panel"><MealLog petId={id} /></div>
              <div className="v2-panel"><WeightLog petId={id} onChange={refreshWeightChart} /></div>
              <div className="v2-panel"><VetVisits petId={id} /></div>
              <div className="v2-panel"><Reminders petId={id} /></div>
              <div className="v2-panel xl:col-span-2"><PhotoGallery petId={id} /></div>
            </div>
          </>
        )}
        {activeTab === 'Meals' && <MealLog petId={id} />}
        {activeTab === 'Weight' && <WeightLog petId={id} onChange={refreshWeightChart} />}
        {activeTab === 'Chart' && (
          <Suspense fallback={<p role="status" className="min-h-60 text-v2-muted">{t('load')}</p>}>
            <WeightChart petId={id} revision={weightRevision} />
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

import { Link } from 'react-router-dom'
import { formatWeight } from '../lib/weight'
import { recordText } from '../lib/recordLanguage'
import PetImage from './PetImage'
import WorkspaceIcon from './WorkspaceIcon'

export default function PetCard({ pet, language, eager }) {
  const t = (key, parameters) => recordText(language, key, parameters)
  const metadata = [
    { label: 'breed', value: pet.breed },
    { label: 'age', value: pet.age != null && t('yearsOld', { value: pet.age }) },
    { label: 'gender', value: pet.gender && t(pet.gender) },
    { label: 'weight', value: pet.weight != null && `${formatWeight(pet.weight, language)} ${t('kg')}` },
  ].filter(field => field.value)

  return (
    <Link to={`/pets/${pet.id}`} className="v2-clickable-card group flex min-w-0 flex-col rounded-2xl border border-v2-line bg-v2-surface p-1 shadow-(--leonis-shadow-sm)">
      <div className="v2-card-media relative aspect-[4/3] overflow-hidden rounded-xl rounded-ee-[2rem] bg-v2-honey">
        <PetImage species={pet.species} src={pet.avatarUrl || pet.avatar_url} loading={eager ? 'eager' : 'lazy'} />
      </div>
      <div className="relative -mt-7 flex grow flex-col gap-3 rounded-t-[1.75rem] bg-v2-surface px-4 pt-4 pb-4 sm:px-5">
        <div className="grid justify-items-start gap-1">
          <h2 className="v2-heading wrap-anywhere"><bdi>{pet.name}</bdi></h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-v2-honey px-2.5 py-1 text-sm font-medium text-v2-ink">
            <WorkspaceIcon name={pet.species === 'dairy-cattle' ? 'cattle' : 'pets'} className="size-4 shrink-0 text-v2-accent" />{t(pet.species)}
          </span>
        </div>
        <dl className="flex grow flex-wrap content-start gap-x-4 gap-y-2 border-t border-v2-line pt-3 text-sm tabular-nums">
          {metadata.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-v2-muted">{t(label)}</dt>
              <dd className="mt-1 font-medium wrap-anywhere"><bdi>{value}</bdi></dd>
            </div>
          ))}
        </dl>
        <span className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-v2-primary px-4 text-sm font-semibold text-v2-on-primary group-hover:bg-(--leonis-primary-hover)">
          {t('viewProfile')}<WorkspaceIcon name="arrow" className="size-4 shrink-0 rtl:rotate-180" />
        </span>
      </div>
    </Link>
  )
}

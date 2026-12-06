import { Link } from 'react-router-dom'
import { formatWeight } from '../lib/weight'
import { recordText } from '../lib/recordLanguage'
import PetImage from './PetImage'
import WorkspaceIcon from './WorkspaceIcon'

export default function PetCard({ pet, language, eager }) {
  const t = (key, parameters) => recordText(language, key, parameters)

  return (
    <Link to={`/pets/${pet.id}`} className="group grid min-w-0 content-start rounded-2xl border border-v2-line bg-v2-surface shadow-(--leonis-shadow-sm) hover:border-v2-control hover:shadow-(--leonis-shadow-md)">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[calc(var(--leonis-radius-lg)-1px)] bg-v2-honey">
        <PetImage src={pet.avatarUrl || pet.avatar_url} loading={eager ? 'eager' : 'lazy'} />
      </div>
      <div className="grid gap-4 p-(--leonis-panel-padding)">
        <div>
          <h2 className="v2-heading wrap-anywhere"><bdi>{pet.name}</bdi></h2>
          <p className="mt-1 text-sm text-v2-muted wrap-anywhere">
            {t(pet.species)}{pet.breed && <> · <bdi>{pet.breed}</bdi></>}
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm tabular-nums">
          {pet.age != null && <div><dt className="text-xs text-v2-muted">{t('age')}</dt><dd className="mt-1">{t('yearsOld', { value: pet.age })}</dd></div>}
          {pet.gender && <div><dt className="text-xs text-v2-muted">{t('gender')}</dt><dd className="mt-1">{t(pet.gender)}</dd></div>}
          {pet.weight != null && <div><dt className="text-xs text-v2-muted">{t('weight')}</dt><dd className="mt-1"><bdi>{formatWeight(pet.weight, language)} {t('kg')}</bdi></dd></div>}
        </dl>
        <span className="flex min-h-11 items-center justify-between gap-2 border-t border-v2-line pt-3 text-sm font-semibold text-v2-accent group-hover:underline">
          {t('viewRecords')}
          <WorkspaceIcon name="arrow" className="size-4 shrink-0 rtl:rotate-180" />
        </span>
      </div>
    </Link>
  )
}

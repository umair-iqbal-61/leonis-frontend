import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

const species = ['dog', 'cat', 'bird', 'fish', 'rabbit', 'dairy-cattle', 'other']

export default function AnimalForm({ form, setForm, onSubmit, busy, onCancel, allowedSpecies = species }) {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const update = field => event => setForm(current => ({ ...current, [field]: event.target.value }))
  return (
    <form onSubmit={onSubmit} aria-busy={busy} className="v2-editor max-w-none">
      <label><span>{t('animalName')} <span aria-hidden="true">*</span></span>
        <input autoComplete="off" name="animal-name" value={form.name} onChange={update('name')} required />
      </label>
      <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1 max-md:gap-4.5">
        <label><span>{t('species')} <span aria-hidden="true">*</span></span>
          <select value={form.species} onChange={update('species')} required>
            {!allowedSpecies.includes(form.species) && <option value={form.species}>{form.species}</option>}
            {allowedSpecies.map(value => <option key={value} value={value}>{t(value)}</option>)}
          </select>
        </label>
        <label>{t('gender')}
          <select value={form.gender} onChange={update('gender')}>
            <option value="">{t('unknownValue')}</option>
            {['male', 'female'].map(value => <option key={value} value={value}>{t(value)}</option>)}
          </select>
        </label>
      </div>
      <label>{t('breed')}
        <input value={form.breed} onChange={update('breed')} />
      </label>
      <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1 max-md:gap-4.5">
        <label>{t('ageYears')}
          <input type="number" min="0" step="1" inputMode="numeric" value={form.age} onChange={update('age')} />
        </label>
        <label>{t('weightKg')}
          <input type="number" min="0" step="any" inputMode="decimal" value={form.weight} onChange={update('weight')} />
        </label>
      </div>
      <label>{t('notes')}
        <textarea rows={4} value={form.notes} onChange={update('notes')} />
      </label>
      <div className="flex flex-wrap justify-end gap-2.5 max-md:[&>button]:flex-1">
        <button type="button" onClick={onCancel} className="v2-action text-sm">{t('cancel')}</button>
        <button type="submit" disabled={busy} className="v2-primary text-sm">{t(busy ? 'saving' : 'saveProfile')}</button>
      </div>
    </form>
  )
}

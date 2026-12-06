import { CareHeading, CareState } from './CareView'
import { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'
import { recordText } from '../../lib/recordLanguage'

export default function SpeciesGuide({ pet, language }) {
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [vaccination, setVaccination] = useState(null)
  const url = `/pets/${pet.id}/guide`

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(url, { signal: controller.signal })
      .then(({ data, vaccination }) => {
        if (controller.signal.aborted) return
        setEntries(data)
        setVaccination(vaccination)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [url, attempt])

  const t = key => recordText(language, key)
  return (
    <section className="v2-care">
      <CareHeading icon="book" title={t('guide')} description={t('guideScope')} />
      {error && <div className="grid justify-items-start gap-2">
        <CareState kind="error">{t('error')}</CareState>
        <button type="button" className="v2-action text-sm" onClick={() => { setError(false); setAttempt(value => value + 1) }}>{t('tryAgain')}</button>
      </div>}
      {!entries && !error && <CareState kind="loading">{t('load')}</CareState>}
      {entries?.length === 0 && <CareState icon="book">{t('noGuide')}</CareState>}
      {vaccination?.source && <article className="space-y-3 rounded-xl border border-v2-line bg-v2-canvas p-4">
        <h3 className="font-semibold">{t('vaccinationGuideTitle')}</h3>
        <p className="text-sm">{t('vaccinationGuideHint')}</p>
        <ul className="list-disc space-y-1 ps-5 text-sm">
          {vaccination.expected.map(key => <li key={key}>{t(key)}</li>)}
        </ul>
        <a className="text-sm text-v2-accent underline underline-offset-2" href={vaccination.source.url}>{vaccination.source.title}</a>
      </article>}
      {entries?.map(entry => (
        <article key={entry.id} className="rounded-xl border border-v2-line bg-v2-canvas p-4 wrap-anywhere space-y-3">
          <h3 className="font-semibold">{entry.title[language] ?? entry.title.en}</h3>
          <p className="text-sm">{entry.text[language] ?? entry.text.en}</p>
          <a className="text-sm text-v2-accent underline underline-offset-2" href={entry.source.url}>{entry.source.title}</a>
        </article>
      ))}
    </section>
  )
}

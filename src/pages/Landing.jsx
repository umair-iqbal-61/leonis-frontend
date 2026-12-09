import { Link } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'
import WorkspaceIcon from '../components/WorkspaceIcon'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

const features = [
  ['homeRecords', 'records'],
  ['homeQuality', 'quality'],
  ['homeAssistant', 'spark'],
]

export default function Landing() {
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  return (
    <PublicLayout>
      <section className="relative isolate grid bg-v2-muted-surface md:min-h-[34rem] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:min-h-[40rem]">
        <div className="relative z-10 grid content-center justify-items-start gap-5 px-5 py-9 sm:px-8 md:py-14 md:pe-8 md:ps-[max(2rem,calc((100vw-76rem)/2))] xl:gap-7">
          <p className="flex items-center gap-2 font-v2-ui text-2xl font-bold tracking-[-.06em]" dir="ltr">
            leonis<span className="-ms-2 text-[#6d28d9] dark:text-[#c4b5fd]">.</span>
          </p>
          <h1 className="v2-title max-w-[11ch] text-[clamp(2.5rem,6.5vw,6rem)] leading-[.98] tracking-[-.04em] wrap-anywhere
            [&:lang(ur)]:max-w-none [&:lang(ur)]:text-[clamp(2.25rem,5.3vw,4.75rem)] [&:lang(ur)]:leading-[1.4]">
            {t('homeTitle')}
          </h1>
          <p className="max-w-105 text-sm leading-relaxed text-v2-muted sm:text-base xl:text-lg">{t('homeDescription')}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/signup" className="v2-primary text-sm">{t('getStarted')}<WorkspaceIcon name="arrow" className="size-4 rtl:rotate-180" /></Link>
            <a href="#how" className="inline-flex min-h-11 items-center text-sm font-semibold text-v2-accent underline underline-offset-4">{t('seeWorkflow')}</a>
          </div>
        </div>
        <figure className="v2-editorial-photo v2-card-media relative aspect-[4/3] min-w-0 overflow-hidden bg-v2-honey md:aspect-auto">
          <img className="absolute inset-0 size-full object-cover object-[54%_50%]" src="/leonis-cat.jpg" alt={t('homePhoto')} fetchPriority="high" width="1800" height="1200" />
          <figcaption className="v2-glass v2-glass-photo absolute end-3 bottom-3 max-w-[calc(100%-1.5rem)] rounded-lg px-2">
            <a className="inline-flex min-h-11 items-center text-xs text-v2-ink underline underline-offset-2" href="https://unsplash.com/photos/sleeping-orange-and-white-cat-by-window-YMEC22V5uLE">{t('homePhotoCredit')}</a>
          </figcaption>
        </figure>
      </section>
      <div className="mx-auto max-w-330 px-5 sm:px-8">
        <section className="grid gap-6 py-9 sm:py-12 md:grid-cols-3 md:gap-9 xl:py-16" aria-label={t('records')}>
          {features.map(([key, icon]) => (
            <article key={key} className="v2-editorial-mark grid content-start gap-3 border-t border-v2-line pt-4">
              <WorkspaceIcon name={icon} className="size-6 text-v2-accent" />
              <h2 className="v2-heading">{t(key)}</h2><p className="max-w-prose text-sm leading-relaxed text-v2-muted">{t(key + 'Text')}</p>
            </article>
          ))}
        </section>
        <section id="how" className="scroll-mt-28 border-y border-v2-line py-9 sm:py-12" tabIndex={-1}>
          <h2 className="v2-title">{t('homeStepsTitle')}</h2>
          <ol className="mt-6 grid gap-5 sm:gap-7 md:grid-cols-3">
            {['homeStep1', 'homeStep2', 'homeStep3'].map((key, index) => (
              <li key={key} className="flex gap-3">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-v2-honey font-medium text-v2-accent">{index + 1}</span>
                <div><h3 className="font-semibold">{t(key)}</h3><p className="mt-1 text-sm leading-relaxed text-v2-muted">{t(key + 'Text')}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-5 py-9 sm:py-14">
          <h2 className="v2-title">{t('homeFinal')}</h2>
          <Link to="/signup" className="v2-primary text-sm">{t('createAccount')}</Link>
        </section>
        <footer className="flex flex-wrap justify-between gap-4 border-t border-v2-line py-6 text-sm text-v2-muted"><span dir="ltr">leonis.</span><p>{t('homeFooter')}</p></footer>
      </div>
    </PublicLayout>
  )
}

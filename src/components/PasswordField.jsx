import { useId, useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'

export default function PasswordField({ value, onChange, autoComplete, minLength, describedBy, label, name = 'password' }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const { language } = useLanguage()
  const t = key => recordText(language, key)

  return <div className="grid gap-2">
    <label htmlFor={id}>{label ?? t('password')}</label>
    <div className="relative">
      <input id={id} className="w-full min-h-12 rounded-xl border border-line bg-canvas px-3 pe-13! text-base text-ink" type={visible ? 'text' : 'password'} name={name}
        autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} value={value}
        onChange={onChange} required minLength={minLength} aria-describedby={describedBy} />
      <button type="button" className="absolute inset-y-0 end-0 grid w-12 place-items-center rounded-xl text-muted hover:text-ink"
        aria-label={t(visible ? 'hidePassword' : 'showPassword')} aria-controls={id}
        onClick={() => setVisible(current => !current)}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="2.5" />
          {visible && <path d="m3 3 18 18" />}
        </svg>
      </button>
    </div>
  </div>
}

import { useState } from 'react'
import PasswordField from '../components/PasswordField'
import { useLanguage } from '../hooks/useLanguage'
import { apiFetch } from '../lib/api'
import { emailError, emailText } from '../lib/accountEmail'
import { marketInput, marketPrimary } from '../lib/marketplace'
import { settingsText } from '../lib/settingsLanguage'

export default function AccountEmail({ account, onPending }) {
  const { language } = useLanguage()
  const t = key => emailText(language, key)
  const setting = key => settingsText(language, key)
  const [email, setEmail] = useState(account.pendingEmail ?? '')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const { pendingEmail, sent } = await apiFetch('/account/email', { method: 'POST', body: JSON.stringify({ email, password }) })
      onPending(pendingEmail)
      setPassword('')
      setNotice(!sent ? t('sendFailed') : account.email ? setting('checkBoth') : t('sent'))
    } catch (error) {
      setError(error.code === 'INVALID_CREDENTIALS' ? setting('incorrectPassword') : emailError(language, error.code))
    } finally {
      setBusy(false)
    }
  }

  return <section aria-labelledby="settings-email" className="space-y-3 py-6">
    <h3 id="settings-email" className="v2-heading text-xl">{t('email')}</h3>
    {account.email
      ? <p><bdi className="break-all">{account.email}</bdi> <span className="text-sm text-muted">· {t('linked')}</span></p>
      : <p className="text-muted">{setting('noEmail')}</p>}
    {account.pendingEmail && <p className="text-sm text-muted">{t('pendingAddress')} <bdi className="break-all">{account.pendingEmail}</bdi></p>}
    {!account.emailEnabled && <p role="status" className="text-sm text-muted">{t('disabled')}</p>}
    {account.emailEnabled && <details className="group">
      <summary className="min-h-11 w-fit cursor-pointer py-2 font-semibold text-accent hover:underline">
        {setting(account.email ? 'changeEmail' : 'addEmail')}
      </summary>
      <p className="mt-1 text-sm text-muted">{account.email ? setting('replaceHint') : t('settingsHint')}</p>
      <form className="mt-4 grid max-w-115 gap-4 rounded-xl bg-v2-muted-surface p-4" onSubmit={submit}>
        <label className="grid gap-2 text-sm font-medium">{setting('newEmail')}
          <input className={marketInput} type="email" dir="ltr" autoComplete="email" required maxLength={254}
            value={email} onChange={event => setEmail(event.target.value)} />
        </label>
        <PasswordField label={setting('currentPassword')} value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" />
        {error && <p role="alert" className="v2-feedback">{error}</p>}
        {notice && <p role="status" className="text-accent">{notice}</p>}
        <button className={`${marketPrimary} justify-self-start`} disabled={busy}>
          {busy ? t('pleaseWait') : account.pendingEmail && email.trim().toLowerCase() === account.pendingEmail ? setting('sendAgain') : t('addEmail')}
        </button>
      </form>
    </details>}
  </section>
}

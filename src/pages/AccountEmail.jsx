import { useEffect, useState } from 'react'
import PasswordField from '../components/PasswordField'
import { useLanguage } from '../hooks/useLanguage'
import { apiFetch } from '../lib/api'
import { emailError, emailText } from '../lib/accountEmail'
import { marketInput, marketPrimary } from '../lib/marketplace'

export default function AccountEmail() {
  const { language } = useLanguage()
  const t = key => emailText(language, key)
  const [account, setAccount] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/account/email', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) { setAccount(data); setEmail(data.pendingEmail ?? '') } })
      .catch(() => { if (!controller.signal.aborted) setError('error') })
    return () => controller.abort()
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setNotice(''); setError('')
    try {
      const { pendingEmail, sent } = await apiFetch('/account/email', { method: 'POST', body: JSON.stringify({ email, password }) })
      setAccount(current => ({ ...current, pendingEmail }))
      setPassword('')
      setNotice(sent ? 'sent' : 'sendFailed')
    } catch (error) {
      setError(error.code ?? 'error')
    } finally {
      setBusy(false)
    }
  }

  return <section className="max-w-115 space-y-4">
    <h1 className="text-3xl font-semibold">{t('settingsTitle')}</h1>
    <p className="text-muted">{t('settingsHint')}</p>
    {error && <p role="alert" className="text-rose-700 dark:text-rose-300">{emailError(language, error)}</p>}
    {notice && <p role="status">{t(notice)}</p>}
    {!account && !error && <p role="status">{t('load')}</p>}
    {account?.email && <p>{t('linked')} <bdi className="break-all">{account.email}</bdi></p>}
    {account?.pendingEmail && <p>{t('pendingAddress')} <bdi className="break-all">{account.pendingEmail}</bdi></p>}
    {account && !account.emailEnabled && <p role="status">{t('disabled')}</p>}
    {account?.emailEnabled && !account.email && <form className="grid gap-5 pt-2" onSubmit={submit}>
      <label className="grid gap-2">{t('email')}
        <input className={marketInput} type="email" dir="ltr" autoComplete="email" required maxLength={254}
          value={email} onChange={event => setEmail(event.target.value)} />
      </label>
      <PasswordField value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" />
      <button className={marketPrimary} disabled={busy}>{t(busy ? 'pleaseWait' : 'addEmail')}</button>
    </form>}
  </section>
}

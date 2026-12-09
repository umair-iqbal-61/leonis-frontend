import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import AccountFrame from '../components/AccountFrame'
import { useAccountEmailOptions } from '../hooks/useAccountEmailOptions'
import { useLanguage } from '../hooks/useLanguage'
import { emailError, emailText } from '../lib/accountEmail'
import { apiFetch } from '../lib/api'
import { marketInput, marketPrimary } from '../lib/marketplace'

export default function AccountRecovery({ mode }) {
  const { hash, state, pathname } = useLocation()
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = key => emailText(language, key)
  const status = useAccountEmailOptions()
  const [value, setValue] = useState(state?.username ?? '')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const token = new URLSearchParams(hash.slice(1)).get('token')
  const verify = mode === 'verify'
  const reset = mode === 'reset'
  const needsToken = Boolean(token) && (reset || verify)
  const complete = ['verified', 'resetDone', 'approvalPending'].includes(result)
  const canSend = status === 'enabled' || needsToken

  async function submit(event) {
    event.preventDefault()
    if (busy || !canSend) return
    setBusy(true); setError(''); setResult('')
    try {
      if (needsToken) {
        const response = await apiFetch(verify ? '/auth/verify-email' : '/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) })
        setPassword('')
        setResult(reset ? 'resetDone' : response.pending ? 'approvalPending' : 'verified')
        navigate(pathname, { replace: true, state })
      } else {
        await apiFetch(verify ? '/auth/resend-verification' : '/auth/forgot-password', {
          method: 'POST', body: JSON.stringify(verify ? { username: value } : { email: value }),
        })
        setResult(verify ? 'resendQueued' : 'resetQueued')
      }
    } catch (error) {
      setError(error.code ?? 'error')
    } finally {
      setBusy(false)
    }
  }

  return <AccountFrame title={t(verify ? 'verifyTitle' : reset ? 'resetTitle' : 'forgotTitle')}
    icon={verify ? 'mail' : 'key'} description={!complete ? t(verify ? needsToken ? 'verifyHint' : 'pending' : reset ? 'passwordHint' : 'forgotHint') : undefined}>
      {!complete && verify && !needsToken && typeof state?.sent === 'boolean' && !result && <p role="status" className="mt-3">{t(state.sent ? 'sent' : 'sendFailed')}</p>}
      {result && <p role="status" className="rounded-xl bg-v2-muted-surface p-3 text-sm">{t(result)}</p>}
      {error && <p role="alert" className="v2-feedback">{emailError(language, error)}</p>}
      {!complete && reset && !token && <p role="alert" className="v2-feedback">{t('invalidLink')}</p>}
      {!complete && !needsToken && !reset && status === 'loading' && <p role="status" className="text-sm text-v2-muted">{t('load')}</p>}
      {!complete && !needsToken && !reset && status === 'disabled' && <p role="status" className="mt-4">{t('disabled')}</p>}
      {!complete && !needsToken && !reset && status === 'error' && <p role="alert" className="v2-feedback">{t('error')}</p>}
      {!complete && (reset ? needsToken : canSend) && <form aria-busy={busy} className="v2-auth-form" onSubmit={submit}>
        {needsToken ? <PasswordField value={password} onChange={event => setPassword(event.target.value)}
          autoComplete={reset ? 'new-password' : 'current-password'} minLength={reset ? 8 : undefined} />
          : <label className="grid gap-2">{t(verify ? 'username' : 'email')}
            <input className={marketInput} type={verify ? 'text' : 'email'} autoComplete={verify ? 'username' : 'email'}
              dir="ltr" required value={value} maxLength={verify ? 128 : 254} onChange={event => setValue(event.target.value)} />
          </label>}
        <button className={marketPrimary} disabled={busy}>{t(busy ? 'pleaseWait' : verify ? needsToken ? 'confirmEmail' : 'resend' : reset ? 'savePassword' : 'sendReset')}</button>
      </form>}
      <div className="flex flex-wrap gap-x-5 border-t border-v2-line pt-2 text-sm text-v2-accent underline underline-offset-4">
        <Link to="/login" state={state} className="inline-flex min-h-11 items-center">{t('backToLogin')}</Link>
        {reset && !complete && <Link to="/forgot-password" className="inline-flex min-h-11 items-center">{t('sendReset')}</Link>}
        {verify && needsToken && !complete && <Link to="/verify-email" replace className="inline-flex min-h-11 items-center">{t('resend')}</Link>}
      </div>
  </AccountFrame>
}

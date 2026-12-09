import AccountFrame from '../components/AccountFrame'
import PasswordField from '../components/PasswordField'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import { useState } from 'react'
import { apiFetch } from '../lib/api'
import { Link, useLocation } from 'react-router-dom'
import { emailError, emailText } from '../lib/accountEmail'

export default function Login({ setSession }) {
  const { state } = useLocation()
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unverified, setUnverified] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setUnverified(false)
    try {
      setLoading(true)
      const { token } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username,
          password
        })
      })

      localStorage.setItem('token', token)
      setSession(token)
      setLoading(false)
    } catch (error) {
      setUnverified(error.code === 'EMAIL_NOT_VERIFIED')
      setError(emailError(language, error.code))
      setLoading(false)
    }
  }

  return (
    <AccountFrame title={t('welcomeBack')} description={t('authDescription')}>
        {error && <p role="alert" className="v2-feedback">{error}</p>}
        <form aria-busy={loading} onSubmit={handleLogin} className="v2-auth-form">
          <label>{t('username')}
            <input type="text" name="username" autoComplete="username" value={username}
              onChange={event => setUsername(event.target.value)} required />
          </label>
          <PasswordField value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" />
          <Link className="min-h-11 inline-flex items-center text-v2-accent underline" to="/forgot-password" state={state}>{emailText(language, 'forgotTitle')}</Link>
          {unverified && <Link className="min-h-11 inline-flex items-center text-v2-accent underline" to="/verify-email" state={{ ...state, username }}>{emailText(language, 'resend')}</Link>}

          <button type="submit" disabled={loading} className="v2-primary w-full text-sm">{t(loading ? 'pleaseWait' : 'login')}</button>
        </form>
        <p className="border-t border-v2-line pt-4 text-v2-muted text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 [&_a]:text-v2-accent [&_a]:underline [&_a]:underline-offset-[3px]">{t('noAccount')} <Link to="/signup" state={state}>{t('createAccount')}</Link></p>
    </AccountFrame>
  )
}

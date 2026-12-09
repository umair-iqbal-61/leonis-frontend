import AccountFrame from '../components/AccountFrame'
import PasswordField from '../components/PasswordField'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import { useState } from 'react'
import { apiFetch } from '../lib/api'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { workspaceText } from '../lib/workspace'
import { useAccountEmailOptions } from '../hooks/useAccountEmailOptions'
import { emailError, emailText } from '../lib/accountEmail'

const minimumPasswordLength = 8

export default function Signup() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const emailStatus = useAccountEmailOptions()
  const { language } = useLanguage()
  const t = key => recordText(language, key)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [workspace, setWorkspace] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e) => {
    e.preventDefault()
    if (loading || emailStatus !== 'enabled') return
    setError('')
    if ([...password].length < minimumPasswordLength || !password.trim() || new TextEncoder().encode(password).length > 72) {
      setError(t('passwordHint'))
      return
    }
    try {
      setLoading(true)
      const result = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username,
          password,
          workspace,
          email,
        })
      })

      navigate('/verify-email', { replace: true, state: { ...state, username, sent: result.sent } })
    } catch (error) {
      const key = { INVALID_USERNAME: 'usernameHint', INVALID_PASSWORD: 'passwordHint', USERNAME_TAKEN: 'usernameTaken', AUTH_RATE_LIMIT: 'authRateLimit' }[error.code]
      setError(key ? t(key) : error.code === 'EMAIL_DISABLED' ? emailText(language, 'signupUnavailable') : error.message === 'INVALID_WORKSPACE' ? workspaceText(language, 'INVALID_WORKSPACE') : emailError(language, error.code))
      setLoading(false)
    }
  }

  return (
    <AccountFrame title={t('createAccount')} description={t('authDescription')}>
        {error && <p role="alert" className="v2-feedback">{error}</p>}
        {emailStatus === 'loading' && <p role="status" className="text-sm text-v2-muted">{t('load')}</p>}
        {emailStatus === 'error' && <p role="alert" className="v2-feedback">{t('error')}</p>}
        {emailStatus === 'disabled' && <p role="alert" className="v2-feedback">{emailText(language, 'signupUnavailable')}</p>}
        <form aria-busy={loading} onSubmit={handleSignup} className="v2-auth-form">
          <label>{t('username')}
            <input type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
              aria-describedby="signup-username-hint" value={username}
              onChange={event => setUsername(event.target.value)} required />
          </label>
          <p id="signup-username-hint" className="text-muted text-[13px] leading-[1.7]">{t('usernameHint')}</p>
          <div className="grid gap-2">
            <label htmlFor="signup-email">{emailText(language, 'email')}</label>
            <input id="signup-email" type="email" autoComplete="email" dir="ltr" value={email} maxLength={254} required
              onChange={event => setEmail(event.target.value)} aria-describedby="signup-email-hint" />
            <span id="signup-email-hint" className="text-muted text-[13px]">{emailText(language, 'emailHint')}</span>
          </div>
          <PasswordField value={password} onChange={event => setPassword(event.target.value)}
            autoComplete="new-password" minLength={minimumPasswordLength} describedBy="signup-password-hint" />
          <p id="signup-password-hint" className="text-muted text-[13px] leading-[1.7]">{t('passwordHint')}</p>
          <label>{workspaceText(language, 'choose')}
            <select value={workspace} onChange={event => setWorkspace(event.target.value)} required disabled={loading}>
              <option value="">{workspaceText(language, 'placeholder')}</option>
              {['PETS', 'LIVESTOCK', 'BOTH'].map(value => <option key={value} value={value}>{workspaceText(language, value)}</option>)}
            </select>
          </label>
          <p className="text-muted text-[13px] leading-[1.7]">{workspaceText(language, 'chooseHint')}</p>
          <button type="submit" disabled={loading || emailStatus !== 'enabled'} className="v2-primary w-full text-sm">{t(loading ? 'pleaseWait' : 'createAccount')}</button>
        </form>
        <p className="border-t border-v2-line pt-4 text-v2-muted text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 [&_a]:text-v2-accent [&_a]:underline [&_a]:underline-offset-[3px]">{t('haveAccount')} <Link to="/login" state={state}>{t('login')}</Link></p>
    </AccountFrame>
  )
}

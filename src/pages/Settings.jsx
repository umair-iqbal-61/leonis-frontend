import { useEffect, useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import WorkspaceIcon from '../components/WorkspaceIcon'
import { CareState } from '../components/tracking/CareView'
import { useDarkMode } from '../hooks/useDarkMode'
import { useLanguage } from '../hooks/useLanguage'
import { emailError, emailText } from '../lib/accountEmail'
import { apiFetch } from '../lib/api'
import { marketButton, marketInput, marketPrimary } from '../lib/marketplace'
import { recordText } from '../lib/recordLanguage'
import { settingsText } from '../lib/settingsLanguage'
import AccountEmail from './AccountEmail'
import Workspaces from './Workspaces'

const sections = { account: 'account', preferences: 'filter', workspaces: 'workspaces' }

function CredentialForm({ kind, onSaved }) {
  const { language } = useLanguage()
  const t = key => settingsText(language, key)
  const passwordChange = kind === 'password'
  const hintId = useId()
  const [currentPassword, setCurrentPassword] = useState('')
  const [value, setValue] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const action = passwordChange ? 'changePassword' : 'changeUsername'

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    setSaved(false)
    if (passwordChange && value !== confirmation) {
      setError(t('mismatch'))
      return
    }
    setBusy(true)
    try {
      const token = localStorage.getItem('token')
      const data = await apiFetch(`/account/${kind}`, {
        method: 'PATCH', body: JSON.stringify({ currentPassword, [kind]: value }),
      })
      if (localStorage.getItem('token') !== token) return
      onSaved(data)
      setCurrentPassword('')
      setValue('')
      setConfirmation('')
      setSaved(true)
    } catch (error) {
      const messages = {
        INVALID_CREDENTIALS: t('incorrectPassword'),
        INVALID_USERNAME: recordText(language, 'usernameHint'),
        USERNAME_TAKEN: recordText(language, 'usernameTaken'),
        PASSWORD_UNCHANGED: t('unchanged'),
      }
      setError(messages[error.code] ?? emailError(language, error.code))
    } finally {
      setBusy(false)
    }
  }

  return <details>
    <summary className="min-h-11 w-fit cursor-pointer py-2 font-semibold text-accent hover:underline">{t(action)}</summary>
    <form className="mt-3 grid max-w-115 gap-4 rounded-xl bg-v2-muted-surface p-4" onSubmit={submit}>
      <PasswordField label={t('currentPassword')} name="current-password" autoComplete="current-password"
        value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} />
      {passwordChange ? <>
        <PasswordField label={t('newPassword')} name="new-password" autoComplete="new-password" minLength={8} describedBy={hintId}
          value={value} onChange={event => setValue(event.target.value)} />
        <p id={hintId} className="text-sm text-muted">{t('passwordHint')}</p>
        <PasswordField label={t('confirmPassword')} name="confirm-password" autoComplete="new-password" minLength={8}
          value={confirmation} onChange={event => setConfirmation(event.target.value)} />
      </> : <>
        <label className="grid gap-2 text-sm font-medium">{t('newUsername')}
          <input className={marketInput} autoComplete="username" autoCapitalize="none" spellCheck={false} dir="auto"
            required minLength={3} maxLength={64} value={value} onChange={event => setValue(event.target.value)} aria-describedby={hintId} />
        </label>
        <p id={hintId} className="text-sm text-muted">{recordText(language, 'usernameHint')}</p>
      </>}
      {error && <p role="alert" className="v2-feedback">{error}</p>}
      {saved && <p role="status" className="text-accent">{t(passwordChange ? 'passwordSaved' : 'usernameSaved')}</p>}
      <button className={`${marketPrimary} justify-self-start`} disabled={busy}>
        {busy ? emailText(language, 'pleaseWait') : t(action)}
      </button>
    </form>
  </details>
}

function Account({ setSession }) {
  const { language } = useLanguage()
  const t = key => settingsText(language, key)
  const [account, setAccount] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/account/email', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setAccount(data) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  if (failed) return <div className="space-y-3 pt-5">
    <p role="alert" className="v2-feedback">{emailError(language, 'error')}</p>
    <button className={marketButton} onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>{t('retry')}</button>
  </div>
  if (!account) return <div className="pt-5"><CareState kind="loading">{emailText(language, 'load')}</CareState></div>

  return <div className="divide-y divide-line">
    <section aria-labelledby="settings-username" className="space-y-2 py-6">
      <h3 id="settings-username" className="v2-heading text-xl">{t('username')}</h3>
      <p><bdi className="break-all">{account.username}</bdi></p>
      <p className="text-sm text-muted">{t('usernameHint')}</p>
      <CredentialForm kind="username" onSaved={({ username }) => setAccount(current => ({ ...current, username }))} />
    </section>
    <AccountEmail key={account.email ?? 'unverified'} account={account} onPending={pendingEmail => setAccount(current => ({ ...current, pendingEmail }))} />
    <section aria-labelledby="settings-password" className="space-y-2 py-6">
      <h3 id="settings-password" className="v2-heading text-xl">{t('password')}</h3>
      <CredentialForm kind="password" onSaved={({ token }) => {
        localStorage.setItem('token', token)
        setSession(token)
        setAccount(current => ({ ...current, pendingEmail: null }))
      }} />
    </section>
    {account.isStoreAdmin && <section className="py-6">
      <h3 className="v2-heading text-xl">{t('storeSettings')}</h3>
      <p className="mt-2 text-sm text-muted">{t('storeHint')}</p>
      <Link to="/store/admin/settings" className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline">
        {t('storeSettings')}
      </Link>
    </section>}
  </div>
}

function Preferences() {
  const { language, setLanguage } = useLanguage()
  const { dark, toggle } = useDarkMode()
  const [permission, setPermission] = useState(() => window.Notification?.permission ?? 'unsupported')
  const [requesting, setRequesting] = useState(false)
  const [permissionError, setPermissionError] = useState(false)
  const t = key => settingsText(language, key)

  async function requestNotifications() {
    setRequesting(true)
    setPermissionError(false)
    try {
      setPermission(await window.Notification.requestPermission())
    } catch {
      setPermissionError(true)
    } finally {
      setRequesting(false)
    }
  }
  return <div className="divide-y divide-line">
    <label className="flex flex-wrap items-center justify-between gap-4 py-6 font-semibold">{t('language')}
      <select className={`${marketInput} max-w-42 dark:[color-scheme:dark]`} value={language} onChange={event => setLanguage(event.target.value)}>
        <option value="en" lang="en">English</option>
        <option value="ur" lang="ur">اردو</option>
      </select>
    </label>
    <fieldset className="flex flex-wrap items-center justify-between gap-4 py-6">
      <legend className="sr-only">{t('theme')}</legend>
      <span aria-hidden="true" className="font-semibold">{t('theme')}</span>
      <div className="v2-glass flex flex-wrap gap-1 rounded-2xl border border-v2-line p-1">
        {['light', 'dark'].map(theme => {
          const selected = dark === (theme === 'dark')
          return <button key={theme} type="button" className={selected ? marketPrimary : marketButton}
            aria-pressed={selected} onClick={() => { if (!selected) toggle() }}>{t(theme)}</button>
        })}
      </div>
    </fieldset>
    <section className="space-y-2 py-6" aria-labelledby="settings-notifications">
      <h3 id="settings-notifications" className="font-semibold">{t('notifications')}</h3>
      <p className="text-sm text-muted" role="status">{permission === 'granted' ? t('notificationsOn') :
        permission === 'unsupported' ? t('notificationsUnavailable') :
        recordText(language, permission === 'denied' ? 'notificationsBlocked' : 'enableNotifications')}</p>
      {permissionError && <p role="alert" className="v2-feedback">{recordText(language, 'error')}</p>}
      {permission === 'default' && <button type="button" className={marketButton} onClick={requestNotifications} disabled={requesting}>
        {requesting ? recordText(language, 'pleaseWait') : t('allowNotifications')}
      </button>}
    </section>
  </div>
}

export default function Settings({ setSession }) {
  const { language } = useLanguage()
  const t = key => settingsText(language, key)
  const [search] = useSearchParams()
  const requested = search.get('section')
  const section = Object.hasOwn(sections, requested) ? requested : 'account'

  return <div className="mx-auto grid max-w-265 gap-5 sm:gap-7">
    <header>
      <h1 className="v2-title md:text-[clamp(2.5rem,4.4vw,3.5rem)] md:leading-tight">{t('title')}</h1>
      <p className="mt-1 text-sm text-v2-muted sm:text-base">{t('intro')}</p>
    </header>
    <div className="grid items-start gap-4 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-5">
      <nav aria-label={t('title')} className="flex min-w-0 flex-wrap gap-1 rounded-2xl border border-v2-line bg-v2-surface p-2 lg:grid">
        {Object.entries(sections).map(([key, icon]) => <Link key={key} to={key === 'account' ? '/settings' : `/settings?section=${key}`}
          aria-current={key === section ? 'page' : undefined}
          className={`v2-nav-state flex min-h-11 min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold wrap-anywhere ${key === section ? 'bg-v2-selected text-v2-selected-ink' : 'text-v2-muted hover:bg-v2-muted-surface'}`}>
          <WorkspaceIcon name={icon} className="size-4 shrink-0" />{t(key)}
        </Link>)}
      </nav>
      <section className="v2-panel" aria-labelledby="settings-section">
        <h2 id="settings-section" className="v2-heading border-b border-v2-line pb-4">{t(section)}</h2>
        {section === 'account' && <Account setSession={setSession} />}
        {section === 'preferences' && <Preferences />}
        {section === 'workspaces' && <div className="pt-5"><Workspaces /></div>}
      </section>
    </div>
  </div>
}

import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { apiFetch } from '../lib/api'
import { useLanguage } from '../hooks/useLanguage'
import { storeText, storeButton } from '../lib/store'
import { CommerceState } from './commerce/CommerceView'

export default function StoreAdminLayout({ children }) {
  const { language } = useLanguage(), t = key => storeText(language, key)
  const { pathname } = useLocation()
  const [access, setAccess] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/store/access', { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setAccess(data.isAdmin ? 'allowed' : 'denied')
    }).catch(() => {
      if (!controller.signal.aborted) setAccess('error')
    })
    return () => controller.abort()
  }, [retry])
  if (access === null) return <CommerceState kind="loading">{t('loading')}</CommerceState>
  if (access === 'error') return <CommerceState kind="error" action={<button className={storeButton} onClick={() => { setAccess(null); setRetry(value => value + 1) }}>{t('reload')}</button>}>{t('failed')}</CommerceState>
  if (access === 'denied') return <CommerceState kind="error">{t('adminOnly')}</CommerceState>
  return <div className="grid min-w-0 gap-5">
    <nav className="flex flex-wrap gap-1 border-b border-v2-line pb-2 text-sm" aria-label={t('admin')}>
      {[['/store/admin', 'products'], ['/store/admin/settings', 'settings'], ['/store/admin/orders', 'allOrders']].map(([path, label]) =>
        <NavLink key={path} to={path} end={label !== 'allOrders'} className={({ isActive }) => {
          const active = isActive || (label === 'products' && pathname.startsWith('/store/admin/products/'))
          return `inline-flex min-h-11 items-center rounded-lg px-3 font-medium ${active ? 'bg-v2-selected text-v2-selected-ink' : 'text-v2-muted hover:bg-v2-muted-surface'}`
        }}>{t(label)}</NavLink>)}
    </nav>
    {children}
  </div>
}

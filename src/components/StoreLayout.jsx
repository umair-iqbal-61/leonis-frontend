import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Dashboard from '../pages/Dashboard'
import PublicLayout from './PublicLayout'
import { CommerceHeading, CommerceNav } from './commerce/CommerceView'
import { apiFetch } from '../lib/api'
import { useLanguage } from '../hooks/useLanguage'
import { useCart } from '../hooks/useCart'
import { storeText } from '../lib/store'

export default function StoreLayout({ session, setSession, children }) {
  const { language } = useLanguage(), { items } = useCart()
  const { pathname } = useLocation()
  const t = key => storeText(language, key)
  const [access, setAccess] = useState(null)
  useEffect(() => {
    if (!session) return
    const controller = new AbortController()
    apiFetch('/store/access', { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setAccess({ session, isAdmin: data.isAdmin })
    }).catch(() => {
      if (!controller.signal.aborted) setAccess({ session, isAdmin: false })
    })
    return () => controller.abort()
  }, [session])
  const links = [
    { path: '/store', title: t('store'), icon: 'store' },
    { path: '/store/cart', title: t('cart'), icon: 'cart', count: items.reduce((sum, item) => sum + item.quantity, 0) },
    { path: session ? '/store/orders' : '/login', title: t('orders'), icon: 'parcel', end: !session },
  ]
  if (session && access?.session === session && access.isAdmin) {
    links.push({ path: '/store/admin', title: t('admin'), icon: 'settings', end: false })
  }
  const content = <div className="mx-auto grid min-w-0 max-w-300 gap-5 sm:gap-6">
    {(pathname === '/store' || pathname === '/store/') && <CommerceHeading title={t('store')} description={t('intro')} />}
    <CommerceNav label={t('store')} links={links} />
    {children}
  </div>
  return session ? <Dashboard setSession={setSession}>{content}</Dashboard>
    : <PublicLayout commerce><div className="px-4 py-6 md:px-6 md:py-10">{content}</div></PublicLayout>
}

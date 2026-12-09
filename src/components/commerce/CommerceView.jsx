import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import WorkspaceIcon from '../WorkspaceIcon'
import { CareState } from '../tracking/CareView'

export function CommerceHeading({ title, description, children }) {
  return <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div className="min-w-0">
      <h1 className="v2-title wrap-anywhere md:text-[clamp(2.5rem,4.4vw,3.75rem)] md:leading-[1.06]">{title}</h1>
      {description && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-v2-muted sm:text-base">{description}</p>}
    </div>
    {children}
  </header>
}

export function CommerceNav({ label, links }) {
  return <nav aria-label={label} className="border-b border-v2-line pb-3">
    <div className="v2-glass inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-v2-line p-1 max-sm:[&>a]:grow">
      {links.map(({ path, title, icon, count, end = true }) => <NavLink key={title} to={path} end={end}
        className={({ isActive }) => `v2-nav-state inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold sm:px-4 ${isActive ? 'bg-v2-primary text-v2-on-primary' : 'text-v2-ink hover:bg-v2-surface'}`}>
        <WorkspaceIcon name={icon} className="size-4 shrink-0" />
        {title}{count > 0 && <bdi>({count})</bdi>}
      </NavLink>)}
    </div>
  </nav>
}

export function CommerceFilters({ label, applied, children, onSubmit, columns }) {
  const [expanded, setExpanded] = useState(false)
  return <div className="rounded-2xl border border-v2-line bg-v2-surface p-3 sm:p-4 lg:p-5">
    <button type="button" className="v2-action w-full justify-between text-sm md:hidden" aria-expanded={expanded}
      aria-controls="commerce-filter-fields" onClick={() => setExpanded(value => !value)}>
      <span className="inline-flex items-center gap-2"><WorkspaceIcon name="filter" className="size-4" />{label}</span>
      <WorkspaceIcon name="chevron" className={expanded ? 'size-4 rotate-180' : 'size-4'} />
    </button>
    {applied.length > 0 && <p className="mt-2 text-sm text-v2-muted wrap-anywhere md:mt-0 md:mb-3"><bdi>{applied.join(' · ')}</bdi></p>}
    <form id="commerce-filter-fields" onSubmit={onSubmit}
      className={`${expanded ? 'grid' : 'hidden'} mt-3 items-end gap-3 md:mt-0 md:grid [&>label]:grid [&>label]:min-w-0 [&>label]:gap-1.5 [&>label]:text-sm [&>label]:font-medium ${columns}`}>
      {children}
    </form>
  </div>
}

export function CommerceState({ kind, icon, action, children }) {
  return <div className="grid gap-3">
    <CareState kind={kind} icon={icon}>{children}</CareState>
    {action && <div>{action}</div>}
  </div>
}

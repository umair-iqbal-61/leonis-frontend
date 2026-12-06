import WorkspaceIcon from '../WorkspaceIcon'

export function CareHeading({ as: Heading = 'h2', icon, title, description, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-v2-line pb-4 sm:pb-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-v2-honey text-v2-ink">
          <WorkspaceIcon name={icon} />
        </span>
        <div className="min-w-0 self-center">
          <Heading className={`${Heading === 'h1' ? 'v2-title' : 'v2-heading'} wrap-anywhere`}>{title}</Heading>
          {description && <p className="mt-1 text-sm text-v2-muted wrap-anywhere">{description}</p>}
        </div>
      </div>
      {children}
    </header>
  )
}

export function CareState({ children, icon = 'records', kind = 'empty' }) {
  if (kind === 'error') return <p role="alert" className="v2-feedback">{children}</p>

  return (
    <div role={kind === 'loading' ? 'status' : undefined} className="grid min-h-28 content-center justify-items-center gap-2 rounded-xl border border-v2-line bg-v2-canvas px-4 py-5 text-center text-sm text-v2-muted wrap-anywhere">
      <span className="grid size-9 place-items-center rounded-xl bg-v2-honey text-v2-ink"><WorkspaceIcon name={kind === 'loading' ? 'clock' : icon} className="size-4" /></span>
      <p>{children}</p>
    </div>
  )
}

import PublicLayout from './PublicLayout'
import WorkspaceIcon from './WorkspaceIcon'

export default function AccountFrame({ title, description, icon = 'account', children }) {
  return (
    <PublicLayout showLogin={false} compact>
      <section className="mx-auto w-full max-w-132 px-4 py-8 sm:px-6 sm:py-14">
        <div className="v2-panel grid gap-5 border-t-4 border-t-v2-primary sm:p-8">
          <header className="grid justify-items-start gap-2">
            <span className="mb-2 grid size-11 place-items-center rounded-xl bg-v2-honey text-v2-accent"><WorkspaceIcon name={icon} /></span>
            <h1 className="v2-title wrap-anywhere sm:text-[2.625rem] sm:leading-tight">{title}</h1>
            {description && <p className="text-sm leading-relaxed text-v2-muted">{description}</p>}
          </header>
          {children}
        </div>
      </section>
    </PublicLayout>
  )
}

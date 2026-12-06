import { useEffect, useId, useRef, useState } from 'react'
import WorkspaceIcon from './WorkspaceIcon'

export default function PetProfileActions({ t, hasPhoto, uploading, onRemovePhoto, onDelete }) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef(null)
  const trigger = useRef(null)
  const panel = useRef(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector('button:not(:disabled)')?.focus()
    function dismiss(event) {
      if (!wrapper.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function closeAndFocus() {
    setOpen(false)
    trigger.current?.focus()
  }

  function invoke(action) {
    closeAndFocus()
    action()
  }

  const action = 'flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-medium text-v2-danger enabled:cursor-pointer enabled:hover:bg-v2-danger-surface disabled:opacity-60'

  return (
    <div ref={wrapper} className="relative" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={event => {
      if (event.key !== 'Escape' || !open) return
      event.preventDefault()
      closeAndFocus()
    }}>
      <button ref={trigger} type="button" className="v2-action size-11 p-0!"
        aria-label={t('profileActions')} aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => setOpen(value => !value)}>
        <WorkspaceIcon name="more" />
      </button>
      {open && <div ref={panel} id={id} className="absolute end-0 top-full z-30 mt-2 w-52 max-w-[calc(100vw-3rem)] rounded-xl border border-v2-control bg-v2-raised p-1.5 shadow-(--leonis-shadow-lg)">
        {hasPhoto && <button type="button" className={action} disabled={uploading} onClick={() => invoke(onRemovePhoto)}>{t('removeAvatar')}</button>}
        <button type="button" className={action} onClick={() => invoke(onDelete)}>{t('deleteAnimal')}</button>
      </div>}
    </div>
  )
}

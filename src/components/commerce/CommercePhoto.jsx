import { useState } from 'react'
import WorkspaceIcon from '../WorkspaceIcon'

function PhotoContent({ src, alt, fallback, lazy, fit }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <span className="flex flex-col items-center gap-1.5 p-3 text-center text-sm text-v2-muted">
    <WorkspaceIcon name="photo" className="size-7" />{fallback}
  </span>
  return <img className={`absolute inset-0 size-full ${fit}`} src={src} alt={alt} loading={lazy ? 'lazy' : undefined} onError={() => setFailed(true)} />
}

export default function CommercePhoto({ src, alt = '', fallback, lazy, fit = 'object-cover', className = 'aspect-[4/3]' }) {
  return <div className={`relative grid place-items-center overflow-hidden bg-v2-muted-surface ${className}`}>
    <PhotoContent key={src} src={src} alt={alt} fallback={fallback} lazy={lazy} fit={fit} />
  </div>
}

export function CommerceGallery({ photos, title, fallback, photoLabel, fit, frame = 'aspect-[4/3]' }) {
  const [selected, setSelected] = useState(0)
  return <div className="min-w-0">
    <CommercePhoto className={`${frame} rounded-2xl border border-v2-line`} src={photos[selected]?.url} alt={title} fallback={fallback} fit={fit} />
    {photos.length > 1 && <div className="mt-3 flex flex-wrap gap-3">
      {photos.map((image, index) => <button type="button" key={image.id} aria-label={photoLabel(index + 1)}
        aria-pressed={selected === index} onClick={() => setSelected(index)}
        className={`size-16 rounded-xl border-2 p-0.5 ${selected === index ? 'border-v2-accent' : 'border-v2-line'}`}>
        <CommercePhoto src={image.url} className="h-full rounded-lg" />
      </button>)}
    </div>}
  </div>
}

import { useState } from 'react'
import WorkspaceIcon from './WorkspaceIcon'

export default function PetImage({ src, alt = '', loading }) {
  const [failedSource, setFailedSource] = useState(null)

  if (src && failedSource !== src) {
    return <img src={src} alt={alt} loading={loading} onError={() => setFailedSource(src)}
      className="absolute inset-0 size-full object-cover" />
  }

  return (
    <div className="absolute inset-0 grid place-items-center bg-v2-honey text-v2-accent" aria-hidden="true">
      <WorkspaceIcon name="pets" className="size-12" />
    </div>
  )
}

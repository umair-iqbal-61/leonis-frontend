import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../lib/api'

export function useWeightReadings(petId, revision, enabled) {
  const [result, setResult] = useState(null)
  const completed = useRef(null)
  const ready = result?.petId === petId && result?.revision === revision

  useEffect(() => {
    if (!enabled || (completed.current?.petId === petId && completed.current?.revision === revision)) return
    const controller = new AbortController()
    apiFetch(`/pets/${petId}/weights`, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        completed.current = { petId, revision }
        setResult({ petId, revision, data })
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ petId, revision, error: error.message })
      })
    return () => controller.abort()
  }, [enabled, petId, revision])

  return ready ? result : null
}

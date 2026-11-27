import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

export function useAccountEmailOptions() {
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/auth/options', { signal: controller.signal })
      .then(({ emailEnabled }) => { if (!controller.signal.aborted) setStatus(emailEnabled ? 'enabled' : 'disabled') })
      .catch(() => { if (!controller.signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [])
  return status
}

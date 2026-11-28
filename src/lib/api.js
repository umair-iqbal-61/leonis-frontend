import { recordErrorText, recordText } from './recordLanguage'

const BASE_URL = import.meta.env.VITE_API_URL
const startupStatuses = new Set([502, 503, 504])

function waitForRetry(delay, signal) {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, delay)
    function abort() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
}

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token')
  const language = localStorage.getItem('record-language')
  const t = key => recordText(language, key)
  const isFormData = options.body instanceof FormData
  const deadline = AbortSignal.timeout(65_000)
  const signal = options.signal ? AbortSignal.any([deadline, options.signal]) : deadline
  const isRead = (options.method ?? 'GET').toUpperCase() === 'GET'

  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (!isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  let response
  let body
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers, signal })
    // A sleeping API may briefly return a gateway error while waking up.
    for (let delay = 1000; isRead && startupStatuses.has(response.status); delay = Math.min(delay * 2, 16_000)) {
      await response.body?.cancel()
      await waitForRetry(delay, signal)
      response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers, signal })
    }
    body = await response.json().catch(error => {
      signal.throwIfAborted()
      if (response.ok) throw error
      return null
    })
  } catch {
    options.signal?.throwIfAborted()
    throw new Error(t(deadline.aborted ? 'requestTimedOut' : response ? 'error' : 'connectionProblem'))
  }

  if (response.ok) return body
  if (body?.code === 'SESSION_EXPIRED' && token && localStorage.getItem('token') === token) {
    localStorage.removeItem('token')
    window.dispatchEvent(new Event('leonis-session-ended'))
  }
  const message = response.status < 500 && typeof body?.message === 'string' ? body.message : t('error')
  const error = new Error(recordErrorText(language, body?.code, message))
  error.code = body?.code
  throw error
}

const BASE_URL = import.meta.env.VITE_API_URL

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token')

  const isFormData = options.body instanceof FormData

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(isFormData ? {} : { "Content-Type": "application/json" })
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  })

  if (response.ok === false) {
    const body = await response.json().catch(error => {
      if (error.name === 'AbortError') throw error
      return null
    })
    if (body?.code === 'SESSION_EXPIRED' && token && localStorage.getItem('token') === token) {
      localStorage.removeItem('token')
      window.dispatchEvent(new Event('leonis-session-ended'))
    }
    const error = new Error(body?.message || 'The server could not complete the request. Please try again.')
    error.code = body?.code
    throw error
  }

  return response.json()
}

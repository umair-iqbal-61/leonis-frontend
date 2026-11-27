import { Navigate, useLocation } from 'react-router-dom'

export default function ProtectedRoute({ session, children }) {
  const { pathname, search, hash } = useLocation()
  return session ? children : <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />
}

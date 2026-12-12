import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loading } from './Theme'

export default function ProtectedRoute({ children, requireRole }) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="flex justify-center"><Loading /></div>
  }
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (requireRole && profile?.role !== requireRole) {
    return <Navigate to="/" replace />
  }
  return children
}

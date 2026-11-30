import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Spinner from '../components/Spinner'
import { useAuth } from './AuthContext'

export default function GuestRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Spinner label="Checking your session…" />
  }

  if (user) {
    const fallback = location.pathname === '/register' ? '/profile' : '/manage'
    return <Navigate to={location.state?.from ?? fallback} replace />
  }

  return <Outlet />
}

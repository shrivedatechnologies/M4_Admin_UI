import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
export default function ProtectedRoute({ role }) {
  const user = useSelector(s => s.auth.user)
  return user?.role === role ? <Outlet /> : <Navigate to="/login" replace />
}

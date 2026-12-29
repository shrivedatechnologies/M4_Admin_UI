import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Route, Routes } from 'react-router-dom'
import { api } from './api/endpoints'
import { loggedIn } from './store'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBox from './components/ErrorBox'
import Dashboard from './pages/admin/Dashboard'
import ComplaintDetail from './pages/admin/ComplaintDetail'

const demo = import.meta.env.VITE_USE_MOCK === 'true'

// Temporary login: M3 replaces it with pages/auth/Login.jsx
function TempLogin() {
  const user = useSelector(s => s.auth.user), dispatch = useDispatch()
  const [error, setError] = useState('')
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  const submit = async e => { e.preventDefault(); setError('')
    try { dispatch(loggedIn(await api.login(Object.fromEntries(new FormData(e.target))))) } catch (x) { setError(x.message) } }
  return <div className="flex min-h-screen flex-col"><Navbar /><main id="main" className="grid flex-1 place-items-center p-4"><form onSubmit={submit} className="card w-full max-w-md space-y-4 border-t-4 !border-t-cyan !p-6">
    <h1 className="text-xl font-bold text-gov">Official sign in</h1><p className="text-sm text-navy/70">For authorised officials only.</p>
    <input className="field" name="mobile" aria-label="Mobile" placeholder="Mobile" defaultValue={demo ? import.meta.env.VITE_ADMIN_MOBILE : ''} required />
    <input className="field" name="password" type="password" aria-label="Password" placeholder="Password" defaultValue={demo ? import.meta.env.VITE_ADMIN_PASSWORD : ''} required />
    <ErrorBox message={error} /><button className="btn w-full">Log in</button></form></main><Footer /></div>
}
export default function App() {
  return <Routes>
    <Route path="/login" element={<TempLogin />} />
    <Route element={<ProtectedRoute role="admin" />}><Route element={<Layout />}>
      <Route path="/admin" element={<Dashboard />} />
      <Route path="/admin/complaints/:id" element={<ComplaintDetail />} />
    </Route></Route>
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
}

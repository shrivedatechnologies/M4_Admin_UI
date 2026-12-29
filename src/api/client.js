const BASE = import.meta.env.VITE_API_URL || ''
export const photoUrl = p => !p ? '' : p.startsWith('data:') ? p : BASE + p
export async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const isForm = body instanceof FormData
  const res = await fetch(`${BASE}/api${path}`, {
    method, body: body && !isForm ? JSON.stringify(body) : body,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !isForm && { 'Content-Type': 'application/json' }) },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

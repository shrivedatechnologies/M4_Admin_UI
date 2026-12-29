const pic = (label, c) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${c}"/><text x="200" y="155" font-family="sans-serif" font-size="24" fill="#fff" text-anchor="middle">${label}</text></svg>`)
const ago = h => new Date(Date.now() - h * 36e5).toISOString()
const SLA = { High: 24, Medium: 48, Low: 72 }
const mk = (id, category, severity, department, area, status, h, extra = {}) => ({
  id, code: `FP-${1000 + id}`, category, severity, department, area, status, description: `${category} reported near ${area}.`, note: '', lat: 17.66, lng: 75.906,
  before_photo: pic('Before', '#475569'), after_photo: null, verdict: null, reason: null, upvotes: id % 4, assigned_to: null, assigned_name: null,
  created_at: ago(h), updated_at: ago(1), due_at: ago(h - SLA[severity]), citizen_confirmed: null, flags: [], is_replay: false, ...extra })
const men = [{ id: 3, name: 'Ramesh Jadhav' }, { id: 4, name: 'Sunil Kale' }]
const db = [
  mk(1, 'Garbage dump', 'High', 'Sanitation', 'Station Road', 'Pending', 30),
  mk(2, 'Pothole', 'Medium', 'Roads', 'Saat Rasta', 'Pending', 5),
  mk(3, 'Streetlight', 'Low', 'Electrical', 'Hotgi Road', 'Assigned', 10, { assigned_to: 3, assigned_name: 'Ramesh Jadhav' }),
  mk(4, 'Water leak', 'High', 'Water Supply', 'Jule Solapur', 'Manual Review', 20, { assigned_to: 4, assigned_name: 'Sunil Kale', after_photo: pic('After', '#0f766e'), verdict: 'Manual review', reason: 'Background does not match', flags: ['NOT_LIVE', 'WRONG_PLACE'] }),
  mk(5, 'Garbage dump', 'Medium', 'Sanitation', 'Vijapur Road', 'Verified', 40, { assigned_to: 3, assigned_name: 'Ramesh Jadhav', after_photo: pic('After', '#15803d'), verdict: 'Verified', reason: 'Garbage removed, same place', citizen_confirmed: true, is_replay: true }),
]
const view = c => ({ ...c, overdue: c.status !== 'Verified' && new Date(c.due_at) < new Date() })
const find = id => db.find(c => c.id === Number(id))
const wait = v => new Promise(r => setTimeout(() => r(structuredClone(v)), 250))
export const mock = {
  login: async ({ mobile, password }) => {
    if (mobile !== import.meta.env.VITE_ADMIN_MOBILE || password !== import.meta.env.VITE_ADMIN_PASSWORD) throw new Error('Wrong mobile number or password')
    return wait({ token: 'mock-token', user: { id: 2, name: 'Admin', role: 'admin' } })
  },
  stats: async () => { const all = db.map(view), n = s => all.filter(c => c.status === s).length
    return wait({ total: all.length, pending: n('Pending'), assigned: n('Assigned'), in_progress: n('In Progress'), manual_review: n('Manual Review'), verified: n('Verified'), overdue: all.filter(c => c.overdue).length, by_category: {} }) },
  complaints: async (q = {}) => wait({ items: db.map(view).filter(c => ['category', 'severity', 'status'].every(k => !q[k] || c[k] === q[k])) }),
  complaint: async id => { const c = find(id); if (!c) throw new Error('Complaint not found'); return wait({ complaint: view(c) }) },
  servicemen: async () => wait({ items: men }),
  assign: async (id, sid) => { const c = find(id); Object.assign(c, { status: 'Assigned', assigned_to: sid, assigned_name: men.find(m => m.id === sid).name }); return wait({ complaint: view(c) }) },
  review: async (id, decision, reason) => { const c = find(id), ok = decision === 'approve'; Object.assign(c, { status: ok ? 'Verified' : 'In Progress', verdict: ok ? 'Verified' : 'Rejected', reason }); return wait({ complaint: view(c) }) },
  timeline: async id => { const c = find(id), after = c.after_photo
    return wait({ chain_ok: true, evidence: after ? [{ kind: 'after', flags: c.flags, is_live: !c.flags.includes('NOT_LIVE') }] : [],
      verifications: after ? [{ ai_verdict: 'Verified', final_verdict: c.verdict, ai_reason: 'Problem no longer visible', trust_reason: c.reason, is_replay: c.is_replay }] : [],
      events: [{ event: 'Created', actor_role: 'user', note: '', created_at: c.created_at, hash: 'a3f9c1d2' }, ...(c.assigned_to ? [{ event: 'Assigned', actor_role: 'admin', note: c.assigned_name, created_at: c.updated_at, hash: '7be04a11' }] : [])] }) },
}

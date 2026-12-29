import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../../api/endpoints'
import { photoUrl } from '../../api/client'
import Badge from '../../components/Badges'
import Loader from '../../components/Loader'
import ErrorBox from '../../components/ErrorBox'

const queues = { All: () => true, Pending: c => c.status === 'Pending', Overdue: c => c.overdue, 'Manual Review': c => c.status === 'Manual Review' }
const options = { category: ['Garbage dump', 'Pothole', 'Streetlight', 'Water leak', 'Other'], severity: ['High', 'Medium', 'Low'], status: ['Pending', 'Assigned', 'In Progress', 'Manual Review', 'Verified'] }
const parts = [['pending', 'Pending', 'bg-slate-400'], ['assigned', 'Assigned', 'bg-brand'], ['in_progress', 'In Progress', 'bg-cyan'], ['manual_review', 'Manual Review', 'bg-purple-500'], ['verified', 'Verified', 'bg-green-600']]
const tints = { '': '!bg-blue-50', Pending: '!bg-slate-100', Assigned: '!bg-sky-100', 'In Progress': '!bg-orange-50', 'Manual Review': '!bg-purple-50', Verified: '!bg-green-50' }
const due = c => { if (c.status === 'Verified') return 'Closed'; const h = Math.round((new Date(c.due_at) - Date.now()) / 36e5); return h < 0 ? `${-h}h late` : `${h}h left` }

export default function Dashboard() {
  const [params, setParams] = useSearchParams()
  const [tries, setTries] = useState(0), [search, setSearch] = useState('')
  const [stats, setStats] = useState(), [items, setItems] = useState(), [error, setError] = useState('')
  const queue = queues[params.get('queue')] ? params.get('queue') : 'All'
  const set = (k, v) => setParams(p => { v ? p.set(k, v) : p.delete(k); return p })
  const query = params.toString()
  useEffect(() => { let live = true; setError('')
    const q = Object.fromEntries(Object.keys(options).map(k => [k, params.get(k) || '']))
    Promise.all([api.stats(), api.complaints(q)]).then(([s, c]) => { if (live) { setStats(s); setItems(c.items) } }).catch(e => live && setError(e.message))
    return () => { live = false } }, [query, tries])
  if (!items) return error ? <ErrorBox message={error} onRetry={() => setTries(t => t + 1)} /> : <Loader />
  const rank = c => (c.status === 'Verified' ? Infinity : new Date(c.due_at).getTime())
  const shown = items.filter(queues[queue]).filter(c => `${c.code} ${c.area} ${c.department}`.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => rank(a) - rank(b))
  const exportCsv = () => {
    const cell = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
    const rows = [['Complaint ID', 'Category', 'Area', 'Department', 'Severity', 'Status', 'Due'], ...shown.map(c => [c.code, c.category, c.area, c.department, c.severity, c.status, new Date(c.due_at).toLocaleString('en-IN')])]
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })), download: 'complaint-register.csv' })
    a.click(); URL.revokeObjectURL(a.href)
  }
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold text-gov">Complaint register</h1>
    <ErrorBox message={error} onRetry={() => setTries(t => t + 1)} />
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {[['total', '', 'Total'], ...parts].map(([k, status]) => { const label = k === 'total' ? 'Total' : status
        return <button key={k} aria-pressed={(params.get('status') || '') === status} onClick={() => set('status', status)} className={`card ${tints[status]} cursor-pointer text-left hover:border-brand aria-pressed:border-brand aria-pressed:ring-2 aria-pressed:ring-brand`}>
          <span aria-hidden="true" className={`mb-2 block h-1.5 w-8 rounded-full ${parts.find(p => p[1] === status)?.[2] || 'bg-gov'}`} />
          <span className="block text-3xl leading-tight font-bold tabular-nums">{stats[k]}</span><span className="text-sm">{label}</span></button> })}
    </section>
    <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-white" role="img" aria-label={parts.map(([k, n]) => `${n}: ${stats[k]}`).join(', ')}>
      {parts.map(([k, n, color]) => stats[k] > 0 && <span key={k} title={`${n}: ${stats[k]}`} className={color} style={{ flexGrow: stats[k] }} />)}
    </div>
    <nav className="flex gap-1 overflow-x-auto border-b-2 border-gov/20" aria-label="Queues">{Object.keys(queues).map(n =>
      <button key={n} aria-pressed={queue === n} onClick={() => set('queue', n === 'All' ? '' : n)} className="min-h-11 shrink-0 cursor-pointer rounded-t-xl px-4 font-semibold aria-pressed:bg-gov aria-pressed:text-white">{n} ({items.filter(queues[n]).length})</button>)}</nav>
    <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
      <input className="field" type="search" aria-label="Search complaints" placeholder="Search ID, area or department" value={search} onChange={e => setSearch(e.target.value)} />
      {Object.entries(options).map(([k, list]) =>
        <select key={k} aria-label={k} className="field" value={params.get(k) || ''} onChange={e => set(k, e.target.value)}>
          <option value="">Any {k}</option>{list.map(o => <option key={o}>{o}</option>)}</select>)}
      <button className="btn" disabled={!shown.length} onClick={exportCsv}>Export CSV</button>
    </div>
    <div className="card overflow-x-auto !p-0"><table className="w-full min-w-[46rem] border-collapse">
      <caption className="sr-only">Complaints, earliest due date first</caption>
      <thead><tr>{['Complaint ID', 'Category', 'Area and department', 'Severity', 'Status', 'Time limit'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{shown.map(c => <tr key={c.id} className="hover:bg-tint/60">
        <td><Link className="font-semibold text-brand underline" to={`/admin/complaints/${c.id}`}>{c.code}</Link></td>
        <td><div className="flex items-center gap-2"><img src={photoUrl(c.before_photo)} alt="" className="size-10 rounded-lg object-cover" />{c.category}</div></td>
        <td>{c.area}<span className="block text-sm text-navy/70">{c.department}</span></td>
        <td><Badge>{c.severity}</Badge></td>
        <td><div className="flex flex-wrap gap-1"><Badge>{c.status}</Badge>{c.flags?.map(f => <Badge key={f}>{f}</Badge>)}{c.is_replay && <Badge>REPLAY</Badge>}</div></td>
        <td className={c.overdue ? 'font-semibold text-red-700' : ''}>{due(c)}</td></tr>)}</tbody></table>
      {!shown.length && <p className="p-4 text-center">No complaints match. Change the queue, search or filters.</p>}</div>
  </div>
}

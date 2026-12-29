import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/endpoints'
import Badge from '../../components/Badges'
import Loader from '../../components/Loader'
import ErrorBox from '../../components/ErrorBox'
import ProofView from '../../components/ProofView'
import Timeline from '../../components/Timeline'

export default function ComplaintDetail() {
  const { id } = useParams()
  const [c, setC] = useState(), [log, setLog] = useState(), [men, setMen] = useState([])
  const [man, setMan] = useState(''), [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState('')
  const load = async () => {
    const { complaint } = await api.complaint(id); setC(complaint); setMan(String(complaint.assigned_to || ''))
    setMen((await api.servicemen()).items)
    await api.timeline(id).then(setLog).catch(e => setError(e.message))
  }
  useEffect(() => { load().catch(e => setError(e.message)) }, [id])
  const act = async (fn, message) => { setBusy(true); setError(''); setDone(''); try { await fn(); await load(); setReason(''); setDone(message) } catch (e) { setError(e.message) } setBusy(false) }
  if (!c) return error ? <ErrorBox message={error} /> : <Loader />
  const v = log?.verifications?.at(-1)
  const flags = [...new Set([...(c.flags || []), ...(log?.evidence || []).flatMap(e => e.flags || [])])]
  return <div className="space-y-4">
    <nav aria-label="Breadcrumb" className="text-sm"><Link to="/admin" className="text-brand underline">Complaint register</Link> / <span aria-current="page">{c.code}</span></nav>
    <div><h1 className="text-2xl font-bold text-gov">{c.category} <span className="text-navy/40">{c.code}</span></h1>
      <div className="mt-1 flex flex-wrap gap-1"><Badge>{c.severity}</Badge><Badge>{c.status}</Badge>{c.overdue && <Badge>Overdue</Badge>}{(v?.is_replay || c.is_replay) && <Badge>REPLAY</Badge>}</div></div>
    <ErrorBox message={error} onRetry={() => { setError(''); load().catch(e => setError(e.message)) }} />
    {done && <p role="status" className="pop rounded-xl bg-green-50 p-3 font-semibold text-green-800">{done}</p>}
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]"><div className="space-y-4">
      <section className="card space-y-3"><h2 className="font-bold">Proof</h2><div className="relative"><ProofView before={c.before_photo} after={c.after_photo} />
          {c.status === 'Verified' && <p className="stamp pointer-events-none absolute right-3 bottom-10 -rotate-12 rounded-lg border-4 border-green-600 bg-white/90 px-3 py-1 text-xl font-extrabold text-green-700">Verified</p>}</div>
        {flags.length > 0 && <div className="flex flex-wrap gap-1">{flags.map(f => <Badge key={f}>{f}</Badge>)}</div>}
        {(v || c.verdict) && <dl className="grid gap-2 sm:grid-cols-2">{[['AI verdict', v?.ai_verdict, v?.ai_reason], ['Final verdict after trust checks', v?.final_verdict || c.verdict, v?.trust_reason || c.reason]].map(([t, verdict, why]) =>
          <div key={t} className="rounded-xl bg-page p-3"><dt className="text-sm text-navy/60">{t}</dt><dd className="font-bold">{verdict || 'Not available'}</dd><dd className="text-sm">{why}</dd></div>)}</dl>}
        {c.citizen_confirmed != null && <p className="text-sm font-semibold">{c.citizen_confirmed ? 'Citizen confirmed the fix' : 'Citizen says it is not fixed'}</p>}</section>
      <section className="card"><p>{c.description}</p>{c.note && <p className="mt-1 text-sm">Note: {c.note}</p>}
        <p className="mt-2 text-sm text-navy/60">{c.area}, {c.department}. Due {new Date(c.due_at).toLocaleString()}. {c.upvotes} upvotes.</p>
        <a className="text-sm font-semibold text-brand" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${c.lat},${c.lng}`}>Open in Google Maps</a></section>
    </div><div className="space-y-4">
      {['Pending', 'Assigned'].includes(c.status) && <section className="card space-y-2"><h2 className="font-bold">Assign service man</h2>
        <select className="field" aria-label="Service man" value={man} onChange={e => setMan(e.target.value)}><option value="">Choose a person</option>{men.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
        <button className="btn w-full" disabled={!man || busy} onClick={() => act(() => api.assign(c.id, Number(man)), 'Complaint assigned')}>{busy ? 'Assigning…' : 'Assign'}</button></section>}
      {c.status === 'Manual Review' && <section className="card space-y-2 !bg-purple-50 ring-2 ring-purple-400"><h2 className="font-bold">Your review</h2>
        <textarea className="field" rows="3" aria-label="Reason" placeholder="Write the reason (required)" value={reason} onChange={e => setReason(e.target.value)} />
        <div className="grid grid-cols-2 gap-2">{[['approve', 'Approve fix', 'bg-green-700'], ['reject', 'Reject fix', '!bg-white !text-red-700 ring-2 ring-red-600']].map(([d, label, color]) =>
          <button key={d} className={`btn ${color}`} disabled={!reason.trim() || busy} onClick={() => act(() => api.review(c.id, d, reason.trim()), d === 'approve' ? 'Fix approved' : 'Fix rejected')}>{label}</button>)}</div></section>}
      {c.assigned_name && <p className="card">Assigned to <b>{c.assigned_name}</b></p>}
      {log && <Timeline events={log.events} chainOk={log.chain_ok} />}
    </div></div>
  </div>
}

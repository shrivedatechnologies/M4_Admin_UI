export default function Timeline({ events = [], chainOk }) {
  return <section className="card"><h2 className="font-bold">Timeline</h2>
    <p className={`text-sm ${chainOk ? 'text-green-700' : 'text-red-700'}`}>{chainOk ? 'Hash chain is intact' : 'Hash chain is broken: records may have been changed'}</p>
    <ol className="grow-y mt-3 space-y-3 border-l-2 border-brand/30 pl-4">{events.map((e, i) => <li key={i} className="rise relative" style={{ animationDelay: `${i * 120}ms` }}>
      <span aria-hidden="true" className="absolute top-1.5 -left-[22px] size-2.5 rounded-full bg-brand" />
      <p className="font-semibold">{e.event} <span className="font-normal text-navy/60">by {e.actor_role}</span></p>
      {e.note && <p className="text-sm">{e.note}</p>}
      <p className="text-xs text-navy/50">{new Date(e.created_at).toLocaleString()}, hash {e.hash?.slice(0, 10)}</p></li>)}</ol></section>
}

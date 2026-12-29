const tone = { High: 'bg-red-100 text-red-700', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-green-100 text-green-700', Pending: 'bg-slate-100 text-slate-700', Assigned: 'bg-blue-100 text-blue-700', 'In Progress': 'bg-cyan-100 text-cyan-800', 'Manual Review': 'bg-purple-100 text-purple-700', Verified: 'bg-green-100 text-green-700' }
export default function Badge({ children, className = '' }) {
  return <span className={`inline-block rounded-full border border-current/30 px-2 py-0.5 text-xs font-semibold ${tone[children] || 'bg-orange-100 text-orange-800'} ${className}`}>{children}</span>
}

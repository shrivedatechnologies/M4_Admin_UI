export default function Loader() {
  return <div role="status" aria-label="Loading" className="space-y-3">
    <div className="skeleton h-32 !rounded-2xl" />{[0, 1, 2].map(i => <div key={i} className="skeleton h-24 !rounded-2xl" />)}
  </div>
}

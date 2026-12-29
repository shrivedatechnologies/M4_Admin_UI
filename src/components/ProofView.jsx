import { useEffect, useRef, useState } from 'react'
import { photoUrl } from '../api/client'
const tag = 'pointer-events-none absolute top-2 rounded-full bg-navy/80 px-3 py-1 text-sm font-semibold text-white'
export default function ProofView({ before, after }) {
  const [pos, setPos] = useState(50)
  const frame = useRef(0)
  // Sweeps the divider once so the admin sees both photos; touching the slider stops it
  useEffect(() => {
    if (!after || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let start
    const step = now => {
      start ??= now
      const t = Math.min((now - start) / 1600, 1)
      setPos(50 + 45 * Math.cos(t * Math.PI * 2) * (1 - t))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [after])
  return <div>
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-cyan">
      <img src={photoUrl(before)} alt="Before photo" className="absolute inset-0 size-full object-cover" />
      {after && <><img src={photoUrl(after)} alt="After photo" className="absolute inset-0 size-full object-cover" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} />
        <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-cyan" style={{ left: `${pos}%` }} />
        <input type="range" min="0" max="100" value={pos} onPointerDown={() => cancelAnimationFrame(frame.current)} onChange={e => { cancelAnimationFrame(frame.current); setPos(Number(e.target.value)) }} aria-label="Compare before and after" className="absolute inset-0 size-full cursor-ew-resize opacity-0" /></>}
      <span className={`${tag} left-2`}>Before</span>{after && <span className={`${tag} right-2`}>After</span>}
    </div>
    <p className="mt-2 text-sm text-navy/60">{after ? 'Drag across the photo to compare.' : 'No after photo yet.'}</p>
  </div>
}

import { useGarageStore } from '../../store/useGarageStore'

/** Always-available way out of the 3D scene into the plain overview. */
export default function QuickViewButton() {
  const hidden = useGarageStore((s) => s.mode === 'INTRO' || !!s.activeSuit || !!s.activeCar || s.contactOpen)
  const setQuickView = useGarageStore((s) => s.setQuickView)
  if (hidden) return null
  return (
    <button
      type="button"
      onClick={() => setQuickView(true)}
      className="absolute top-4 left-4 z-20 cursor-pointer rounded-full border border-cyan-400/60 bg-slate-950/80 px-4 py-1.5 font-mono text-xs text-cyan-100 uppercase hover:bg-cyan-400 hover:text-black"
    >
      Quick view
    </button>
  )
}

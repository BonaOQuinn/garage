import { useGarageStore } from '../../store/useGarageStore'

/** Asks phone visitors to turn sideways. Pure CSS, so it reacts instantly to rotation. */
export default function RotatePrompt() {
  const quickView = useGarageStore((s) => s.quickView)
  const setQuickView = useGarageStore((s) => s.setQuickView)
  // The quick view is a plain scrolling page, which reads fine upright.
  if (quickView) return null
  return (
    <div className="absolute inset-0 z-50 hidden flex-col items-center justify-center gap-5 bg-[#020b10] px-8 text-center font-mono text-cyan-100 pointer-coarse:portrait:flex">
      <div className="h-16 w-10 animate-[turn-sideways_1.6s_ease-in-out_infinite_alternate] rounded-lg border-2 border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.5)]" aria-hidden />
      <p className="text-xs tracking-[0.4em] text-cyan-300">F.R.I.D.A.Y.</p>
      <p className="text-lg">Turn your phone sideways to enter the garage.</p>
      <button type="button" onClick={() => setQuickView(true)} className="cursor-pointer text-sm text-cyan-300/80 underline underline-offset-4">
        Or open the quick view
      </button>
    </div>
  )
}

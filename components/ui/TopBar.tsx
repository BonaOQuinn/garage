import { useEffect, useState } from 'react'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { canGoFullscreen, enterFullscreen, isFullscreen } from './fullscreen'
import { isTouchDevice } from './touchInput'

/** True when opened from the Home Screen as an app, already without browser bars. */
const runningAsApp =
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true)

function FullscreenButton() {
  const [full, setFull] = useState(isFullscreen)
  const [showTip, setShowTip] = useState(false)

  useEffect(() => {
    const update = () => setFull(isFullscreen())
    document.addEventListener('fullscreenchange', update)
    document.addEventListener('webkitfullscreenchange', update)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      document.removeEventListener('webkitfullscreenchange', update)
    }
  }, [])

  // The iPhone tip hides itself after a few seconds.
  useEffect(() => {
    if (!showTip) return
    const timer = setTimeout(() => setShowTip(false), 7000)
    return () => clearTimeout(timer)
  }, [showTip])

  if (!isTouchDevice || runningAsApp || full) return null

  return (
    <>
      <button
        type="button"
        onClick={() => (canGoFullscreen ? enterFullscreen() : setShowTip(true))}
        className="cursor-pointer rounded-full border border-cyan-400/60 bg-slate-950/80 px-4 py-1.5 font-mono text-xs text-cyan-100 uppercase hover:bg-cyan-400 hover:text-black"
      >
        ⛶ Full screen
      </button>
      {/* iPhone Safari only lets videos go full screen, so point at the one route it allows. */}
      {showTip && (
        <button
          type="button"
          onClick={() => setShowTip(false)}
          className="fixed top-[max(3.75rem,calc(env(safe-area-inset-top)+2.75rem))] left-1/2 z-50 -translate-x-1/2 cursor-pointer rounded-full border border-cyan-300 bg-[#041a26]/95 px-4 py-2 font-mono text-xs whitespace-nowrap text-cyan-50 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
          role="status"
        >
          Tap Share <span aria-hidden>⬆︎</span>, then <b>Add to Home Screen</b> for full screen
        </button>
      )}
    </>
  )
}

/** Top-left buttons: full screen (phones) and the quick view, out of the way of open panels. */
export default function TopBar() {
  const panelOpen = useGarageStore(isBusy)
  const inGarage = useGarageStore((s) => s.mode !== 'INTRO')
  const setQuickView = useGarageStore((s) => s.setQuickView)
  if (panelOpen) return null
  return (
    <div className="absolute top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] z-20 flex gap-2">
      <FullscreenButton />
      {inGarage && (
        <button
          type="button"
          onClick={() => setQuickView(true)}
          className="cursor-pointer rounded-full border border-cyan-400/60 bg-slate-950/80 px-4 py-1.5 font-mono text-xs text-cyan-100 uppercase hover:bg-cyan-400 hover:text-black"
        >
          Quick view
        </button>
      )}
    </div>
  )
}

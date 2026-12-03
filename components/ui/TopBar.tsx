import { useEffect, useState } from 'react'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { isTouchDevice } from './touchInput'

/** True when opened from the Home Screen as an app, already without browser bars. */
const runningAsApp =
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true)

/** Browsers that let a page go full screen (Android, iPad). iPhone Safari does not. */
const canGoFullscreen = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen && document.fullscreenEnabled

function FullscreenButton() {
  const [full, setFull] = useState(false)
  const [showTip, setShowTip] = useState(false)

  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  if (!isTouchDevice || runningAsApp || full) return null

  const goFull = async () => {
    if (!canGoFullscreen) return setShowTip(true)
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      // Where supported, keep the phone sideways while in full screen.
      await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape')
    } catch {
      // Full screen or the orientation lock was refused; the page works either way.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={goFull}
        className="cursor-pointer rounded-full border border-cyan-400/60 bg-slate-950/80 px-4 py-1.5 font-mono text-xs text-cyan-100 uppercase hover:bg-cyan-400 hover:text-black"
      >
        ⛶ Full screen
      </button>
      {showTip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 font-mono text-cyan-50" role="dialog" aria-labelledby="fullscreen-title">
          <div className="max-w-md rounded-xl border border-cyan-400/60 bg-[#041a26] p-5 text-sm leading-relaxed">
            <h2 id="fullscreen-title" className="text-xs tracking-[0.4em] text-cyan-300">
              FULL SCREEN ON IPHONE
            </h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              <li>Tap the Share button, then Add to Home Screen.</li>
              <li>Open Bona&apos;s Garage from your Home Screen. It runs full screen, with no Safari bars.</li>
            </ol>
            <p className="mt-3 text-cyan-300/80">Quicker: tap the page menu next to the address bar and choose Hide Toolbar.</p>
            <button
              type="button"
              autoFocus
              onClick={() => setShowTip(false)}
              className="mt-4 cursor-pointer rounded-full border border-cyan-300 px-5 py-1 text-xs uppercase hover:bg-cyan-300 hover:text-black"
            >
              Got it
            </button>
          </div>
        </div>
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

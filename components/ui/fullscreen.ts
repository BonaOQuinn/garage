type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type FullscreenDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null }

const root = (typeof document !== 'undefined' ? document.documentElement : null) as FullscreenElement | null
const doc = (typeof document !== 'undefined' ? document : null) as FullscreenDocument | null

/** Browsers that let a page go full screen: Android, iPad and desktops. iPhone Safari only allows it for videos. */
export const canGoFullscreen =
  !!root && !!doc && !!(root.requestFullscreen || root.webkitRequestFullscreen) && !!(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled)

export const isFullscreen = () => !!(doc?.fullscreenElement ?? doc?.webkitFullscreenElement)

/**
 * Goes full screen and, where allowed, locks the phone sideways. Must run inside a
 * tap; does nothing where the browser does not allow it. Never throws.
 */
export async function enterFullscreen() {
  if (!canGoFullscreen || !root || isFullscreen()) return
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' })
    else await root.webkitRequestFullscreen?.()
    await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape')
  } catch {
    // Refused (or the orientation lock was); the garage works either way.
  }
}

import { isBusy, useGarageStore } from '../../store/useGarageStore'

export default function ControlsHint() {
  const visible = useGarageStore((s) => s.canMove && !isBusy(s))
  if (!visible) return null

  return (
    <p className="pointer-events-none absolute right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto hidden w-fit rounded-full md:block pointer-coarse:block pointer-coarse:max-w-[55%] pointer-fine:inset-x-4 bg-black/60 px-4 py-2 text-center font-mono text-xs text-cyan-100">
      <span className="pointer-coarse:hidden">
        Arrow keys to move · Drag or two-finger swipe to look · Click the floor to walk · Click a frame, suit, car or the desk to view
      </span>
      <span className="pointer-fine:hidden">Left stick to move · Drag to look · Tap to open</span>
    </p>
  )
}

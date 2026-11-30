import { useGarageStore } from '../../store/useGarageStore'

export default function ControlsHint() {
  const visible = useGarageStore((s) => s.canMove && !s.activeSchool && !s.activeSuit && !s.activeCar)
  if (!visible) return null

  return (
    <p className="pointer-events-none absolute inset-x-4 bottom-4 mx-auto hidden w-fit rounded-full md:block bg-black/60 px-4 py-2 text-center font-mono text-xs text-cyan-100">
      Arrow keys to move · Drag to look · Click the floor to walk · Click a frame, suit or car to view
    </p>
  )
}

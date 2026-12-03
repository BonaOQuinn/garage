import { useEffect, useRef } from 'react'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { isTouchDevice, joystick } from './touchInput'

const RADIUS = 52 // how far the knob travels, in CSS pixels

/**
 * Left-thumb stick for phones. Touch events write straight to the shared joystick
 * value and move the knob with a transform, so there is no React work per move.
 */
export default function Joystick() {
  const visible = useGarageStore((s) => isTouchDevice && s.canMove && !isBusy(s) && !s.quickView)
  const knob = useRef<HTMLDivElement>(null)
  const active = useRef<{ id: number; x: number; y: number } | null>(null)

  const release = () => {
    active.current = null
    joystick.x = 0
    joystick.y = 0
    if (knob.current) knob.current.style.transform = 'translate(-50%, -50%)'
  }

  // Stop walking if the stick disappears mid-push (a suit or car opened, say).
  useEffect(() => {
    if (!visible) release()
    return release
  }, [visible])

  if (!visible) return null
  return (
    <div
      className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-[max(1.5rem,env(safe-area-inset-left))] z-20 h-36 w-36 touch-none rounded-full border-2 border-cyan-300/50 bg-cyan-950/30 backdrop-blur-[2px] select-none"
      onPointerDown={(e) => {
        // Keep receiving this thumb's moves even if it slides off the stick.
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // Capture is a nicety; the stick still works without it.
        }
        const box = e.currentTarget.getBoundingClientRect()
        active.current = { id: e.pointerId, x: box.left + box.width / 2, y: box.top + box.height / 2 }
      }}
      onPointerMove={(e) => {
        const center = active.current
        if (!center || center.id !== e.pointerId) return
        let dx = e.clientX - center.x
        let dy = e.clientY - center.y
        const distance = Math.hypot(dx, dy)
        if (distance > RADIUS) {
          dx = (dx / distance) * RADIUS
          dy = (dy / distance) * RADIUS
        }
        joystick.x = dx / RADIUS
        joystick.y = dy / RADIUS
        if (knob.current) knob.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`
      }}
      onPointerUp={release}
      onPointerCancel={release}
      aria-hidden
    >
      <div
        ref={knob}
        className="absolute top-1/2 left-1/2 h-14 w-14 rounded-full border-2 border-cyan-200 bg-cyan-300/40 shadow-[0_0_18px_rgba(34,211,238,0.6)] will-change-transform"
        style={{ transform: 'translate(-50%, -50%)' }}
      />
    </div>
  )
}

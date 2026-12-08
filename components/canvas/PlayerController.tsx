import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MathUtils } from 'three'
import { education } from '../../data/portfolioData'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { DOOR_DELAY_S } from './ElevatorDoors'
import { FRAME_VIEW } from './EducationWall'
import type { GarageZone } from '../../store/useGarageStore'
import { joystick } from '../ui/touchInput'
import { carViews } from './CarBay'
import { clampToRoom, EYE_HEIGHT, isBlocked, pushOutOfObstacles, WORKSTATION } from './room'
import { suitView } from './SuitBay'
import { WORKSTATION_VIEW } from './Workstation'

const INSIDE_Z = -2.5
const WALK_SPEED = 3.5
const LOOK_SENSITIVITY = 0.004
const MAX_PITCH = 1.1
const ARROWS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

/** Which part of the garage a floor point belongs to, for the F.R.I.D.A.Y. guide. */
function zoneAt(x: number, z: number): GarageZone {
  if (Math.hypot(x - WORKSTATION.x, z - WORKSTATION.z) < 2.8) return 'contact'
  if (z < -12.5) return 'cars'
  if (x < -3.5) return 'suits'
  if (x > 3.5 && z < -3) return 'education'
  return z > -4 ? 'entrance' : 'center'
}

/** First-person camera: elevator walk-in, arrow keys, drag to look, click to walk. */
export default function PlayerController() {
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  const keys = useRef(new Set<string>())
  const look = useRef({ yaw: 0, pitch: 0 })
  const walkInTime = useRef(0)

  useEffect(() => {
    camera.rotation.order = 'YXZ'
    canvas.style.touchAction = 'none'
    const pressed = keys.current
    let drag: { id: number; x: number; y: number } | null = null

    const keyDown = (e: KeyboardEvent) => {
      // Leave the arrow keys alone while the quick view is open, so it can scroll.
      if (!ARROWS.has(e.key) || useGarageStore.getState().quickView) return
      e.preventDefault()
      pressed.add(e.key)
    }
    const keyUp = (e: KeyboardEvent) => pressed.delete(e.key)
    const release = () => {
      pressed.clear()
      drag = null
    }
    const pointerDown = (e: PointerEvent) => {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const pointerMove = (e: PointerEvent) => {
      const state = useGarageStore.getState()
      if (!drag || drag.id !== e.pointerId || !state.canMove || isBusy(state)) return
      // Drag the scene: pulling right turns the view left.
      look.current.yaw += (e.clientX - drag.x) * LOOK_SENSITIVITY
      look.current.pitch = MathUtils.clamp(
        look.current.pitch + (e.clientY - drag.y) * LOOK_SENSITIVITY,
        -MAX_PITCH,
        MAX_PITCH,
      )
      drag.x = e.clientX
      drag.y = e.clientY
    }
    // Two-finger touchpad swipes (and mouse wheels) arrive as wheel events: treat
    // them like dragging the scene, so swiping right turns the view left.
    const wheel = (e: WheelEvent) => {
      e.preventDefault() // no page scroll, pinch zoom or swipe-to-go-back over the garage
      const state = useGarageStore.getState()
      if (e.ctrlKey || !state.canMove || isBusy(state) || state.quickView) return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1
      look.current.yaw -= e.deltaX * unit * LOOK_SENSITIVITY
      look.current.pitch = MathUtils.clamp(look.current.pitch - e.deltaY * unit * LOOK_SENSITIVITY, -MAX_PITCH, MAX_PITCH)
    }
    const pointerUp = () => {
      drag = null
    }

    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', release)
    canvas.addEventListener('pointerdown', pointerDown)
    canvas.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('pointermove', pointerMove)
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('pointercancel', pointerUp)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', release)
      canvas.removeEventListener('pointerdown', pointerDown)
      canvas.removeEventListener('wheel', wheel)
      window.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('pointercancel', pointerUp)
    }
  }, [camera, canvas])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const { mode, canMove, activeSchool, activeSuit, activeCar, contactOpen, walkTarget, allowMovement, walkTo } = useGarageStore.getState()
    const position = camera.position
    if (mode === 'INTRO') return

    if (!canMove) {
      // Walk the visitor out of the elevator once the doors have mostly opened.
      walkInTime.current += delta
      if (walkInTime.current < DOOR_DELAY_S + 1.4) return
      position.z = MathUtils.damp(position.z, INSIDE_Z, 1.2, rawDelta)
      if (position.z - INSIDE_Z < 0.05) allowMovement()
      return
    }

    const school = education.find((s) => s.id === activeSchool)
    const focus = contactOpen
      ? WORKSTATION_VIEW
      : activeCar
      ? carViews.get(activeCar)
      : activeSuit
      ? suitView(activeSuit)
      : school && { ...FRAME_VIEW, y: EYE_HEIGHT, z: school.wallZ }
    let height = EYE_HEIGHT

    if (focus) {
      // Glide up to the chosen frame or suit and face it, taking the shortest turn.
      const turn = focus.yaw - look.current.yaw
      const yaw = look.current.yaw + Math.atan2(Math.sin(turn), Math.cos(turn))
      look.current.yaw = MathUtils.damp(look.current.yaw, yaw, 5, delta)
      look.current.pitch = MathUtils.damp(look.current.pitch, focus.pitch, 5, delta)
      position.x = MathUtils.damp(position.x, focus.x, 4, delta)
      position.z = MathUtils.damp(position.z, focus.z, 4, delta)
      height = focus.y
    } else {
      // Closing a car can leave the camera inside its footprint, where every step would be
      // refused; step back out first.
      if (isBlocked(position.x, position.z)) {
        const [x, z] = pushOutOfObstacles(position.x, position.z)
        position.x = x
        position.z = z
      }
      const held = keys.current
      let forward = Number(held.has('ArrowUp')) - Number(held.has('ArrowDown'))
      let strafe = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))
      // Arrow keys walk at full speed; the phone joystick walks as fast as it is pushed.
      let speed = forward || strafe ? 1 : 0
      if (!speed) {
        forward = -joystick.y
        strafe = joystick.x
        const push = Math.hypot(forward, strafe)
        speed = push < 0.15 ? 0 : Math.min(1, push) // ignore tiny drift around the centre
      }
      let dx = 0
      let dz = 0

      if (speed) {
        if (walkTarget) walkTo(null)
        const { yaw } = look.current
        const step = (WALK_SPEED * delta * speed) / Math.hypot(forward, strafe)
        dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * step
        dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * step
      } else if (walkTarget) {
        const tx = walkTarget[0] - position.x
        const tz = walkTarget[1] - position.z
        const distance = Math.hypot(tx, tz)
        const step = Math.min(distance, WALK_SPEED * delta)
        if (distance < 0.05) walkTo(null)
        else {
          dx = (tx / distance) * step
          dz = (tz / distance) * step
        }
      }

      if (dx || dz) {
        // Slide along cars and stands instead of walking through them.
        const [x, z] = clampToRoom(position.x + dx, position.z + dz)
        if (!isBlocked(x, z)) position.set(x, position.y, z)
        else if (!isBlocked(x, position.z)) position.x = x
        else if (!isBlocked(position.x, z)) position.z = z
        else if (walkTarget) walkTo(null)
      }
    }

    position.y = MathUtils.damp(position.y, height, 4, delta)
    const zone = zoneAt(position.x, position.z)
    if (!focus && zone !== useGarageStore.getState().zone) useGarageStore.getState().setZone(zone)
    camera.rotation.set(look.current.pitch, look.current.yaw, 0)
  })

  return null
}

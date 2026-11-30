import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type Group, type Mesh } from 'three'
import { useGarageStore } from '../../store/useGarageStore'

export const DOOR_WIDTH = 2.4
export const DOOR_HEIGHT = 3
// Lets the black intro screen fade out before the doors move.
export const DOOR_DELAY_S = 0.9

const PANEL_WIDTH = DOOR_WIDTH / 2

export default function ElevatorDoors() {
  const left = useRef<Group>(null)
  const right = useRef<Group>(null)
  const seam = useRef<Mesh>(null)
  const elapsed = useRef(0)

  useFrame((_, rawDelta) => {
    // The scene is paused during the intro, so its first frame can report a huge time step.
    const delta = Math.min(rawDelta, 0.05)
    if (useGarageStore.getState().mode === 'INTRO' || !left.current || !right.current) return
    elapsed.current += delta
    if (elapsed.current < DOOR_DELAY_S) return

    // Slide each panel fully into the wall beside the doorway.
    const target = PANEL_WIDTH / 2 + PANEL_WIDTH
    right.current.position.x = MathUtils.damp(right.current.position.x, target, 2, delta)
    left.current.position.x = -right.current.position.x
    if (seam.current) seam.current.visible = false
  })

  return (
    <group>
      {[
        { ref: left, side: -1 },
        { ref: right, side: 1 },
      ].map(({ ref, side }) => (
        <group key={side} ref={ref} position={[(side * PANEL_WIDTH) / 2, DOOR_HEIGHT / 2, 0]}>
          <mesh>
            <boxGeometry args={[PANEL_WIDTH, DOOR_HEIGHT, 0.08]} />
            <meshStandardMaterial color="#8a929c" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
      <mesh ref={seam} position={[0, DOOR_HEIGHT / 2, 0.045]}>
        <planeGeometry args={[0.02, DOOR_HEIGHT]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
    </group>
  )
}

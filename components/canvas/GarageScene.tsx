import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { DoubleSide, MathUtils } from 'three'
import { useGarageStore } from '../../store/useGarageStore'
import ElevatorDoors, { DOOR_DELAY_S, DOOR_HEIGHT, DOOR_WIDTH } from './ElevatorDoors'

const ROOM = { width: 14, height: 5, depth: 16 }
const EYE_HEIGHT = 1.7
const START_Z = 3
const INSIDE_Z = -2.5

type Vec3 = [number, number, number]

function Slab({ position, size, color }: { position: Vec3; size: Vec3; color: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} metalness={0.1} side={DoubleSide} />
    </mesh>
  )
}

/** The empty garage: it starts at the elevator wall (z = 0) and extends toward -z. */
function Room() {
  const { width, height, depth } = ROOM
  const sideWall = (width - DOOR_WIDTH) / 2

  return (
    <group>
      <Slab position={[0, -0.1, -depth / 2]} size={[width, 0.2, depth]} color="#3a3f47" />
      <Slab position={[0, height + 0.1, -depth / 2]} size={[width, 0.2, depth]} color="#1c2027" />
      <Slab position={[-width / 2, height / 2, -depth / 2]} size={[0.2, height, depth]} color="#555c66" />
      <Slab position={[width / 2, height / 2, -depth / 2]} size={[0.2, height, depth]} color="#555c66" />
      <Slab position={[0, height / 2, -depth]} size={[width, height, 0.2]} color="#4a515b" />

      {/* Elevator wall, built around the doorway. */}
      {[-1, 1].map((side) => (
        <Slab
          key={side}
          position={[side * (DOOR_WIDTH / 2 + sideWall / 2), height / 2, 0]}
          size={[sideWall, height, 0.2]}
          color="#2b3038"
        />
      ))}
      <Slab
        position={[0, DOOR_HEIGHT + (height - DOOR_HEIGHT) / 2, 0]}
        size={[DOOR_WIDTH, height - DOOR_HEIGHT, 0.2]}
        color="#2b3038"
      />

      {/* Ceiling light strips. */}
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, height - 0.02, -depth / 2]}>
          <boxGeometry args={[0.2, 0.04, depth - 3]} />
          <meshBasicMaterial color="#dff6ff" />
        </mesh>
      ))}
      {[-4, -9, -13].flatMap((z) =>
        [-3.5, 3.5].map((x) => (
          <pointLight key={`${x},${z}`} position={[x, height - 0.5, z]} intensity={35} color="#e8f4ff" />
        )),
      )}
    </group>
  )
}

function ElevatorCab() {
  const wallX = DOOR_WIDTH / 2 + 0.4
  return (
    <group>
      <Slab position={[0, -0.1, 2]} size={[wallX * 2, 0.2, 4]} color="#2a2e35" />
      <Slab position={[0, DOOR_HEIGHT + 0.3, 2]} size={[wallX * 2, 0.2, 4]} color="#16191e" />
      <Slab position={[-wallX, 1.6, 2]} size={[0.1, 3.4, 4]} color="#3b414a" />
      <Slab position={[wallX, 1.6, 2]} size={[0.1, 3.4, 4]} color="#3b414a" />
      <Slab position={[0, 1.6, 4]} size={[wallX * 2, 3.4, 0.1]} color="#3b414a" />
      <pointLight position={[0, 2.8, 1.8]} intensity={6} color="#bfe9ff" />
    </group>
  )
}

/** Walks the visitor out of the elevator once the doors have mostly opened. */
function CameraController() {
  const elapsed = useRef(0)

  useFrame(({ camera }, delta) => {
    if (useGarageStore.getState().mode === 'INTRO') return
    elapsed.current += delta
    if (elapsed.current < DOOR_DELAY_S + 1.4) return
    camera.position.z = MathUtils.damp(camera.position.z, INSIDE_Z, 1.2, delta)
  })

  return null
}

export default function GarageScene() {
  return (
    <Canvas camera={{ position: [0, EYE_HEIGHT, START_Z], rotation: [0, 0, 0], fov: 65 }} dpr={[1, 2]}>
      <color attach="background" args={['#05070a']} />
      <hemisphereLight args={['#cfe8ff', '#404040', 1.4]} />
      <Room />
      <ElevatorCab />
      <ElevatorDoors />
      <CameraController />
    </Canvas>
  )
}

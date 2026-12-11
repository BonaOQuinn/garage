import { useCursor } from '@react-three/drei'
import { Component, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Box3, Mesh, MeshStandardMaterial, Vector3, type Texture } from 'three'
import { experience, type Experience } from '../../data/portfolioData'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { useGLTF } from './models'
import { ROOM } from './room'
import SectionSign from './SectionSign'
import { useReflections } from './useReflections'

const BAY = { width: 2.2, firstZ: -3.6, spacing: 2.4 }
const SUIT_X = -ROOM.width / 2 + 0.75
const PLINTH_HEIGHT = 0.2
const SUIT_HEIGHT = 2.1

const bayZ = (index: number) => BAY.firstZ - index * BAY.spacing

/** Where the camera ends up when it zooms into a suit's visor. */
export function suitView(id: string) {
  const index = experience.findIndex((job) => job.id === id)
  if (index < 0) return null
  const head = PLINTH_HEIGHT + SUIT_HEIGHT * 0.9
  return { x: SUIT_X + 0.75, y: head, z: bayZ(index), yaw: Math.PI / 2, pitch: 0 }
}

function SuitModel({ suit, envMap }: { suit: Experience['suit']; envMap: Texture }) {
  const { scene: source } = useGLTF(`/models/${suit.model}.glb`)

  const { scene, scale, offset } = useMemo(() => {
    const scene = source.clone(true)
    // Some downloads carry fully transparent leftover parts (the nano-tech suit has three).
    // They are invisible but would count toward the size and centre, shrinking the suit
    // and pushing it off its plinth, so drop them.
    const hidden: Mesh[] = []
    scene.traverse((child) => {
      if (!(child instanceof Mesh)) return
      const material = child.material
      if (material.transparent && material.opacity === 0) {
        hidden.push(child)
        return
      }
      if (material instanceof MeshStandardMaterial) {
        child.material = material.clone()
        child.material.envMap = envMap
      }
    })
    hidden.forEach((mesh) => mesh.removeFromParent())
    // Downloads come in any size: stand every suit on its plinth at the same height.
    const box = new Box3().setFromObject(scene, true)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    return { scene, scale: SUIT_HEIGHT / size.y, offset: new Vector3(-center.x, -box.min.y, -center.z) }
  }, [source, envMap])

  return (
    // The wall faces +x, so a model that faces +z needs a quarter turn.
    <group rotation={[0, Math.PI / 2 + suit.turn, 0]} scale={scale}>
      <primitive object={scene} position={offset} />
    </group>
  )
}

/** Shown while a model loads, or for good if its file is missing. */
function Hologram() {
  const parts: [number, number, number, number][] = [
    // y, width, height, z offset
    [1.9, 0.3, 0.3, 0],
    [1.4, 0.55, 0.65, 0],
    [0.55, 0.18, 1.05, -0.14],
    [0.55, 0.18, 1.05, 0.14],
  ]
  return (
    <group>
      {parts.map(([y, width, height, z]) => (
        <mesh key={`${y},${z}`} position={[0, y, z]}>
          <boxGeometry args={[0.25, height, width]} />
          <meshBasicMaterial color="#22d3ee" wireframe />
        </mesh>
      ))}
    </group>
  )
}

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Hologram /> : this.props.children
  }
}

function Bay({ job, z, envMap }: { job: Experience; z: number; envMap: Texture }) {
  const viewSuit = useGarageStore((s) => s.viewSuit)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const wallX = -ROOM.width / 2 + 0.12

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        // e.delta is how far the pointer travelled: ignore drag-to-look.
        const state = useGarageStore.getState()
        if (e.delta < 6 && state.canMove && !isBusy(state)) viewSuit(job.id)
      }}
    >
      {/* Lit alcove: back panel, two light tubes and a plinth. */}
      <mesh position={[wallX, 1.4, z]}>
        <boxGeometry args={[0.04, 2.8, BAY.width]} />
        <meshStandardMaterial
          color="#0d2430"
          emissive="#155e75"
          emissiveIntensity={hovered ? 1.4 : 0.5}
          roughness={0.5}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[wallX + 0.25, 1.4, z + (side * BAY.width) / 2]}>
          <boxGeometry args={[0.07, 2.7, 0.07]} />
          <meshBasicMaterial color="#c8f6ff" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[SUIT_X, PLINTH_HEIGHT / 2, z]}>
        <cylinderGeometry args={[0.65, 0.7, PLINTH_HEIGHT, 40]} />
        <meshStandardMaterial color="#232a33" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[SUIT_X, PLINTH_HEIGHT + 0.005, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.6, 48]} />
        <meshBasicMaterial color={hovered ? '#ffffff' : '#67e8f9'} toneMapped={false} />
      </mesh>

      <group position={[SUIT_X, PLINTH_HEIGHT, z]}>
        <ModelBoundary>
          <Suspense fallback={<Hologram />}>
            <SuitModel suit={job.suit} envMap={envMap} />
          </Suspense>
        </ModelBoundary>
      </group>
    </group>
  )
}

/** The armour wall: one suit per job, along the left wall. */
export default function SuitBay() {
  const envMap = useReflections()
  const middle = (bayZ(0) + bayZ(experience.length - 1)) / 2
  return (
    <group>
      {/* One light for the whole wall: a light per suit is costly. */}
      <pointLight position={[SUIT_X + 2, 3.2, middle]} intensity={30} distance={12} color="#cff6ff" />
      <SectionSign title="EXPERIENCE" subtitle="SUIT BAY // WORK HISTORY" position={[-ROOM.width / 2 + 0.15, 3.6, middle]} rotation={[0, Math.PI / 2, 0]} width={3.4} />
      {experience.map((job, index) => (
        <Bay key={job.id} job={job} z={bayZ(index)} envMap={envMap} />
      ))}
    </group>
  )
}

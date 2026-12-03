import { useCursor } from '@react-three/drei'
import { Component, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Box3, Mesh, MeshStandardMaterial, Vector3, type Texture } from 'three'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { useGLTF } from './models'
import { deskToRoom, WORKSTATION } from './room'
import DeskHologram, { HOLOGRAM } from './DeskHologram'
import SectionSign from './SectionSign'
import { useReflections } from './useReflections'

/** Where the camera goes when the desk opens: back far enough to see the whole cube and its controls. */
export const WORKSTATION_VIEW = (() => {
  const distance = 2.75
  const [x, z] = deskToRoom(-distance, 0)
  const y = 2.2
  // Look back along the desk's facing direction, at the hologram's middle.
  const yaw = Math.atan2(-Math.cos(WORKSTATION.facing), Math.sin(WORKSTATION.facing))
  return { x, y, z, yaw, pitch: Math.atan2(HOLOGRAM.y - y, distance + HOLOGRAM.x) }
})()

function Model({ url, height, envMap }: { url: string; height?: number; envMap: Texture }) {
  const { scene: source } = useGLTF(url)
  const { scene, offset, scale } = useMemo(() => {
    const scene = source.clone(true)
    scene.traverse((child) => {
      if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
        child.material = child.material.clone()
        child.material.envMap = envMap
      }
    })
    const box = new Box3().setFromObject(scene)
    const center = box.getCenter(new Vector3())
    const scale = height ? height / box.getSize(new Vector3()).y : 1
    return { scene, scale, offset: new Vector3(-center.x, -box.min.y, -center.z) }
  }, [source, envMap, height])
  return (
    <group scale={scale}>
      <primitive object={scene} position={offset} />
    </group>
  )
}

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Bona's desk: click it to open the contact panel. */
export default function Workstation() {
  const envMap = useReflections()
  const open = useGarageStore((s) => s.contactOpen)
  const viewContact = useGarageStore((s) => s.viewContact)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered && !open)
  const lit = hovered || open

  return (
    <group
      position={[WORKSTATION.x, 0, WORKSTATION.z]}
      rotation={[0, WORKSTATION.facing, 0]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        const state = useGarageStore.getState()
        // e.delta is how far the pointer travelled: ignore drag-to-look.
        if (e.delta < 6 && state.canMove && !isBusy(state)) viewContact(true)
      }}
    >
      <ModelBoundary>
        <Suspense fallback={null}>
          <Model url="/models/monitoring_station.glb" envMap={envMap} />
          <group position={[-1.05, 0, 0.1]} rotation={[0, WORKSTATION.chairTurn, 0]}>
            <Model url="/models/chair.glb" envMap={envMap} />
          </group>
        </Suspense>
      </ModelBoundary>

      {/* The sign gives way to the hologram while the desk is open. */}
      {!open && <SectionSign title="ABOUT · CONTACT" subtitle="CONTROL DESK" position={[-0.15, 2.35, 0]} rotation={[0, -Math.PI / 2, 0]} width={2.1} lit={lit} />}
      <DeskHologram />
      <mesh position={[-0.55, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 1.45, 1]}>
        <ringGeometry args={[0.95, 1, 64]} />
        <meshBasicMaterial color={lit ? '#ffffff' : '#67e8f9'} toneMapped={false} />
      </mesh>
      <pointLight position={[-1.2, 2.6, 0]} intensity={lit ? 14 : 7} distance={5} color="#cff6ff" />
    </group>
  )
}

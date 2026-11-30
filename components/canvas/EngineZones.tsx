import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useState } from 'react'
import { BoxGeometry, EdgesGeometry, LineBasicMaterial, MeshBasicMaterial, Vector3 } from 'three'
import { enginePartInfo, type EnginePart } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'
import { PartLabel } from './EngineAssembly'

/**
 * Hologram scan boxes over a car's own engine, one per part. The group sits at
 * the top centre of the engine bay, with +z pointing out of the bay. They draw
 * over the car like a visor overlay, since some engines are painted on a panel.
 */
export default function EngineZones({ bay, active }: { bay: Vector3; active: boolean }) {
  const activePart = useGarageStore((s) => s.activePart)
  const viewPart = useGarageStore((s) => s.viewPart)
  const [hovered, setHovered] = useState<EnginePart | null>(null)

  const zones = useMemo(() => {
    const w = bay.x
    const l = bay.z
    const h = w * 0.35
    const layout: Record<EnginePart, { at: [number, number, number]; size: [number, number, number] }> = {
      block: { at: [0, -h * 0.55, -0.05 * l], size: [0.42 * w, h * 0.8, 0.5 * l] },
      turbo: { at: [-0.31 * w, -h * 0.35, 0.22 * l], size: [0.17 * w, 0.4 * h, 0.17 * l] },
      battery: { at: [0.32 * w, -h * 0.4, -0.22 * l], size: [0.18 * w, 0.45 * h, 0.22 * l] },
      ecu: { at: [-0.31 * w, -h * 0.4, -0.25 * l], size: [0.16 * w, 0.2 * h, 0.18 * l] },
    }
    return enginePartInfo.map(({ id }) => {
      const geometry = new BoxGeometry(...layout[id].size)
      return {
        id,
        at: layout[id].at,
        geometry,
        edges: new EdgesGeometry(geometry),
        fill: new MeshBasicMaterial({ color: '#22d3ee', transparent: true, depthWrite: false, depthTest: false, toneMapped: false }),
        line: new LineBasicMaterial({ color: '#a5f3fc', transparent: true, depthTest: false, toneMapped: false }),
        // Tag on top of its zone, in the bay's own units.
        label: [layout[id].at[0], layout[id].at[1] + layout[id].size[1] / 2, layout[id].at[2]] as [number, number, number],
      }
    })
  }, [bay])

  useFrame(({ clock }) => {
    const pulse = 0.07 + 0.05 * Math.sin(clock.elapsedTime * 3)
    for (const zone of zones) {
      const level = !active ? 0 : zone.id === activePart ? 0.35 : zone.id === hovered ? 0.25 : pulse
      zone.fill.opacity = level
      zone.line.opacity = active ? Math.min(1, level * 3 + 0.3) : 0
    }
  })

  if (!active) return null
  return (
    <group>
      {zones.map((zone) => (
        <group key={zone.id} position={zone.at}>
          <mesh
            geometry={zone.geometry}
            material={zone.fill}
            renderOrder={10}
            onPointerMove={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation()
              setHovered(zone.id)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHovered(null)
              document.body.style.cursor = 'auto'
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation()
              if (e.delta < 6) viewPart(zone.id)
            }}
          />
          <lineSegments geometry={zone.edges} material={zone.line} renderOrder={11} raycast={() => null} />
        </group>
      ))}
      {zones.map((zone) => (
        <PartLabel key={zone.id} part={zone.id} position={zone.label} />
      ))}
    </group>
  )
}

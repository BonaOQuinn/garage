import { Html } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useState } from 'react'
import { Box3, Color, Group, Mesh, MeshStandardMaterial, Vector3, type Object3D, type Texture } from 'three'
import { enginePartInfo, type EnginePart } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'
import { useGLTF } from './models'

const ENGINE_URL = '/models/6_cylinder_turbo-engine.glb'

// Exhaust, catalytic converter and gearbox run far behind the block, and the
// two top covers hide it.
const DROP = /bbraap|katalysaattori|gearbox|lyste|wheel_holder/i
const PART_OF: [RegExp, EnginePart][] = [
  [/tuurrrbo|turbo|tuebosta/i, 'turbo'],
  [/lohko|sylint|sylion|ljykoppa/i, 'block'],
]
const GLOW = new Color('#22d3ee')

function classify(object: Object3D): EnginePart | null {
  for (let o: Object3D | null = object; o; o = o.parent) {
    for (const [pattern, part] of PART_OF) if (pattern.test(o.name)) return part
  }
  return null
}

/** Copies the engine, trims it to the block, and finds the clickable parts. */
function buildEngine(source: Object3D, envMap: Texture) {
  const engine = new Group()
  engine.add(source.clone(true))
  const doomed: Object3D[] = []
  engine.traverse((o) => DROP.test(o.name) && doomed.push(o))
  doomed.forEach((o) => o.removeFromParent())

  const parts = new Map<Mesh, EnginePart>()
  const materials: Record<EnginePart, MeshStandardMaterial[]> = { block: [], battery: [], turbo: [], ecu: [] }
  engine.traverse((child) => {
    if (!(child instanceof Mesh) || !(child.material instanceof MeshStandardMaterial)) return
    child.material = child.material.clone()
    child.material.envMap = envMap
    const part = classify(child)
    if (part) {
      parts.set(child, part)
      materials[part].push(child.material)
    }
  })

  engine.updateMatrixWorld(true)
  const box = new Box3().setFromObject(engine)
  const size = box.getSize(new Vector3())
  const center = box.getCenter(new Vector3())
  // Centre the engine on x/z with its top at y = 0.
  engine.position.set(-center.x, -box.max.y, -center.z)
  engine.updateMatrixWorld(true)

  const partCenter = (part: EnginePart) => {
    const b = new Box3()
    parts.forEach((p, mesh) => p === part && b.expandByObject(mesh))
    return b.getCenter(new Vector3())
  }
  return { engine, parts, materials, size, labels: { block: partCenter('block'), turbo: partCenter('turbo') } }
}

/** Width and depth of the engine plus its battery and ECU, in engine units. */
export function assemblySize(engine: Vector3) {
  return { width: engine.x + 0.55, depth: engine.z }
}

/** Floating, clickable name tag for an engine part. */
export function PartLabel({ part, position }: { part: EnginePart; position: Vector3 | [number, number, number] }) {
  const activePart = useGarageStore((s) => s.activePart)
  const viewPart = useGarageStore((s) => s.viewPart)
  const label = enginePartInfo.find((p) => p.id === part)!.label
  return (
    <Html position={position} center zIndexRange={[5, 0]}>
      <button
        type="button"
        onClick={() => viewPart(part)}
        className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase shadow-[0_0_12px_rgba(34,211,238,0.5)] transition ${
          part === activePart ? 'border-white bg-cyan-300 text-black' : 'border-cyan-300 bg-slate-950/80 text-cyan-100 hover:bg-cyan-900'
        }`}
      >
        {label}
      </button>
    </Html>
  )
}

/** Size of the trimmed engine, so a car can scale it to fit its bay before it renders. */
export function useEngineSize() {
  const { scene } = useGLTF(ENGINE_URL)
  return useMemo(() => {
    scene.updateMatrixWorld(true)
    const box = new Box3()
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return
      for (let a: Object3D | null = o; a; a = a.parent) if (DROP.test(a.name)) return
      box.expandByObject(o)
    })
    return box.getSize(new Vector3())
  }, [scene])
}

export default function EngineAssembly({
  active,
  envMap,
}: {
  /** True while this car is being inspected: parts glow and can be clicked. */
  active: boolean
  envMap: Texture
}) {
  const { scene: source } = useGLTF(ENGINE_URL)
  const built = useMemo(() => buildEngine(source, envMap), [source, envMap])
  const { engine, parts, materials, size, labels } = built
  const activePart = useGarageStore((s) => s.activePart)
  const viewPart = useGarageStore((s) => s.viewPart)
  const [hovered, setHovered] = useState<EnginePart | null>(null)

  // The battery and ECU are added beside the block, in the same units as the engine.
  const battery = { size: [0.2, 0.22, 0.32] as const, at: new Vector3(size.x / 2 + 0.17, -size.y + 0.2, -0.1) }
  const ecu = { size: [0.16, 0.05, 0.24] as const, at: new Vector3(-size.x / 2 - 0.13, -size.y * 0.45, -0.15) }
  const extra = useMemo(
    () => ({
      battery: new MeshStandardMaterial({ color: '#1b1d22', roughness: 0.6 }),
      ecu: new MeshStandardMaterial({ color: '#9aa3ad', metalness: 0.8, roughness: 0.3 }),
    }),
    [],
  )
  materials.battery = [extra.battery]
  materials.ecu = [extra.ecu]

  useFrame(({ clock }) => {
    const pulse = 0.25 + 0.2 * Math.sin(clock.elapsedTime * 3)
    for (const { id } of enginePartInfo) {
      const intensity = !active ? 0 : id === activePart ? 1.1 : id === hovered ? 0.8 : pulse
      for (const material of materials[id]) {
        material.emissive.copy(GLOW)
        material.emissiveIntensity = intensity
      }
    }
  })

  const partFromEvent = (e: ThreeEvent<PointerEvent | MouseEvent>): EnginePart | null =>
    (e.object.userData.part as EnginePart | undefined) ?? (e.object instanceof Mesh ? (parts.get(e.object) ?? null) : null)

  const handlers = active
    ? {
        onPointerMove: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          const part = partFromEvent(e)
          setHovered(part)
          document.body.style.cursor = part ? 'pointer' : 'auto'
        },
        onPointerOut: () => {
          setHovered(null)
          document.body.style.cursor = 'auto'
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          const part = partFromEvent(e)
          if (part && e.delta < 6) viewPart(part)
        },
      }
    : {}

  // Tags sit on their parts, nudged apart so neighbours do not overlap.
  const labelAt: Record<EnginePart, Vector3> = {
    block: labels.block.clone().setY(0.08),
    turbo: labels.turbo.clone().add(new Vector3(-0.2, 0.05, 0.15)),
    battery: battery.at.clone().add(new Vector3(0.05, 0.22, 0)),
    ecu: ecu.at.clone().add(new Vector3(-0.05, 0.12, -0.15)),
  }

  return (
    <group {...handlers}>
      <primitive object={engine} />
      <mesh position={battery.at} material={extra.battery} userData={{ part: 'battery' }}>
        <boxGeometry args={battery.size} />
      </mesh>
      {[-0.05, 0.05].map((dz, i) => (
        <mesh key={dz} position={[battery.at.x, battery.at.y + 0.12, battery.at.z + dz * 2]} userData={{ part: 'battery' }}>
          <cylinderGeometry args={[0.022, 0.022, 0.03, 12]} />
          <meshStandardMaterial color={i ? '#c81e1e' : '#222'} />
        </mesh>
      ))}
      <mesh position={ecu.at} material={extra.ecu} userData={{ part: 'ecu' }}>
        <boxGeometry args={ecu.size} />
      </mesh>

      {active && enginePartInfo.map(({ id }) => <PartLabel key={id} part={id} position={labelAt[id]} />)}
    </group>
  )
}

useGLTF.preload(ENGINE_URL)

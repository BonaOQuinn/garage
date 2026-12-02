import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Box3, DoubleSide, Group, MathUtils, Mesh, MeshStandardMaterial, Vector3, type Object3D, type Texture } from 'three'
import { clone as cloneRigged } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { projects, type Project } from '../../data/portfolioData'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { useGLTF } from './models'
import EngineAssembly, { assemblySize, useEngineSize } from './EngineAssembly'
import EngineZones from './EngineZones'
import { CAR_ROW, carSlot, STAND_OFFSET } from './room'
import SectionSign from './SectionSign'
import { useReflections } from './useReflections'

const PLATFORM_HEIGHT = 0.12
const HOOD_OPEN = 1.15
const STAND = { height: 0.8, width: 0.9 }

export interface CarView {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
}

/** Camera spot for inspecting each car's engine, filled in once its model has loaded. */
export const carViews = new Map<string, CarView>()

function viewOf(target: Vector3, outward: Vector3, distance: number, height: number): CarView {
  const camera = target.clone().addScaledVector(outward, distance)
  camera.y = target.y + height
  const d = target.clone().sub(camera)
  return { x: camera.x, y: camera.y, z: camera.z, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }
}

interface Hood {
  /** What turns to open the hood: a hinge we add, or the car's own hood bone. */
  pivot: Object3D
  axis: 'x' | 'y' | 'z'
  /** Turn direction and amount added to the rest angle when open. */
  open: number
  rest: number
  side: number
  box: Box3
}

/** Copies a car, drops unwanted parts, and puts the hood on a hinge so it can open. */
function prepareCar(source: Object3D, car: Project['car'], envMap: Texture) {
  const scene = new Group()
  // Rigged cars need their skeleton copied too, or the copy stays bound to the original.
  scene.add(cloneRigged(source))
  if (car.hide) {
    const hide = new RegExp(car.hide)
    const doomed: Object3D[] = []
    scene.traverse((o) => hide.test(o.name) && doomed.push(o))
    doomed.forEach((o) => o.removeFromParent())
  }
  scene.traverse((child) => {
    if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
      child.material = child.material.clone()
      child.material.envMap = envMap
    }
  })
  scene.updateMatrixWorld(true)
  const body = new Box3().setFromObject(scene)
  const center = body.getCenter(new Vector3())
  const size = body.getSize(new Vector3())

  let hood: Hood | null = null
  if (car.hood) {
    const pattern = new RegExp(car.hood)
    const parts = new Set<Object3D>()
    scene.traverse((o) => {
      if (!pattern.test(o.name)) return
      for (let a = o.parent; a; a = a.parent) if (parts.has(a)) return
      parts.add(o)
    })
    if (parts.size) {
      const box = new Box3()
      parts.forEach((p) => {
        box.expandByObject(p)
        // An open hood shows its underside, which models often leave one-sided.
        p.traverse((child) => {
          if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) child.material.side = DoubleSide
        })
      })
      const hoodCenter = box.getCenter(new Vector3())
      const side = Math.sign(hoodCenter.z - center.z) || 1
      const bone = car.hoodBone && scene.getObjectByName(car.hoodBone.name)
      if (car.hoodBone && bone) {
        const { axis, sign, angle = HOOD_OPEN } = car.hoodBone
        hood = { pivot: bone, axis, open: sign * angle, rest: bone.rotation[axis], side, box }
      } else {
        // Hinge on the edge nearest the cabin, so the far edge lifts.
        const pivot = new Group()
        pivot.position.set(hoodCenter.x, box.max.y, side > 0 ? box.min.z : box.max.z)
        scene.add(pivot)
        pivot.updateMatrixWorld(true)
        parts.forEach((p) => pivot.attach(p))
        hood = { pivot, axis: 'x', open: -side * HOOD_OPEN, rest: 0, side, box }
      }
    }
  }
  return { scene, body, center, size, hood }
}

function CarModel({ project, active, envMap, register }: {
  project: Project
  active: boolean
  envMap: Texture
  register: (target: Object3D) => void
}) {
  const { scene: source } = useGLTF(`/models/${project.car.model}.glb`)
  const engineSize = useEngineSize()
  const car = useMemo(() => prepareCar(source, project.car, envMap), [source, project.car, envMap])
  const { scene, body, center, size, hood } = car
  const engineRef = useRef<Group>(null)

  useEffect(() => {
    if (engineRef.current) register(engineRef.current)
  }, [register])

  useFrame((_, delta) => {
    if (!hood) return
    const { pivot, axis, rest, open } = hood
    pivot.rotation[axis] = MathUtils.damp(pivot.rotation[axis], active ? rest + open : rest, 3, delta)
  })

  const scale = CAR_ROW.length / size.z
  // Turn the car so its engine bay faces the visitor.
  const turn = hood && hood.side < 0 ? Math.PI : 0
  const assembly = assemblySize(engineSize)

  let engine: ReactNode
  if (hood) {
    const bay = hood.box.getSize(new Vector3())
    const bayCenter = hood.box.getCenter(new Vector3())
    const fit = Math.min((bay.x * 0.85) / assembly.width, (bay.z * 0.85) / assembly.depth)
    const placement = { position: [bayCenter.x, hood.box.min.y, bayCenter.z] as const, rotation: [0, hood.side > 0 ? 0 : Math.PI, 0] as const }
    engine = project.car.ownEngine ? (
      <group ref={engineRef} {...placement}>
        <EngineZones bay={bay} active={active} />
      </group>
    ) : (
      <group ref={engineRef} {...placement} scale={fit}>
        <EngineAssembly active={active} envMap={envMap} />
      </group>
    )
  }

  return (
    <>
      <group rotation={[0, turn, 0]} scale={scale}>
        <group position={[-center.x, -body.min.y, -center.z]}>
          <primitive object={scene} />
          {engine}
        </group>
      </group>
      {!hood && (
        <group position={[0, -PLATFORM_HEIGHT, STAND_OFFSET]}>
          <mesh position={[0, STAND.height / 2, 0]}>
            <cylinderGeometry args={[0.35, 0.45, STAND.height, 32]} />
            <meshStandardMaterial color="#232a33" metalness={0.8} roughness={0.35} />
          </mesh>
          <group ref={engineRef} userData={{ stand: true }} position={[0, STAND.height + engineSize.y * (STAND.width / assembly.width), 0]} scale={STAND.width / assembly.width}>
            <EngineAssembly active={active} envMap={envMap} />
          </group>
        </group>
      )}
    </>
  )
}

/** Shown while a car loads, or for good if its file is missing. */
function Placeholder() {
  return (
    <mesh position={[0, 0.6, 0]}>
      <boxGeometry args={[CAR_ROW.width, 1.2, CAR_ROW.length]} />
      <meshBasicMaterial color="#22d3ee" wireframe />
    </mesh>
  )
}

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Placeholder /> : this.props.children
  }
}

function Car({ project, index, envMap }: { project: Project; index: number; envMap: Texture }) {
  const slot = carSlot(index)
  const active = useGarageStore((s) => s.activeCar === project.id)
  const viewCar = useGarageStore((s) => s.viewCar)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered && !active)

  const register = useMemo(
    () => (target: Object3D) => {
      target.updateWorldMatrix(true, false)
      const outward = new Vector3(Math.sin(slot.yaw), 0, Math.cos(slot.yaw))
      const at = target.getWorldPosition(new Vector3())
      // A stand engine is lower and closer, so frame it from nearer and lower.
      const view = target.userData.stand ? viewOf(at.setY(at.y - 0.25), outward, 1.9, 1.1) : viewOf(at, outward, 1.3, 1.7)
      carViews.set(project.id, view)
    },
    [project.id, slot.yaw],
  )

  return (
    <group
      position={[slot.x, PLATFORM_HEIGHT, slot.z]}
      rotation={[0, slot.yaw, 0]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        const state = useGarageStore.getState()
        // e.delta is how far the pointer travelled: ignore drag-to-look.
        if (e.delta < 6 && state.canMove && !isBusy(state)) viewCar(project.id)
      }}
    >
      {/* Display platform with a glowing edge. */}
      <mesh position={[0, -PLATFORM_HEIGHT / 2, 0]} scale={[CAR_ROW.width / 2 + 0.35, 1, CAR_ROW.length / 2 + 0.35]}>
        <cylinderGeometry args={[1, 1, PLATFORM_HEIGHT, 48]} />
        <meshStandardMaterial color="#1c2229" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[CAR_ROW.width / 2 + 0.3, CAR_ROW.length / 2 + 0.3, 1]}>
        <ringGeometry args={[0.95, 1, 64]} />
        <meshBasicMaterial color={hovered || active ? '#ffffff' : '#67e8f9'} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3.6, 0]} intensity={hovered || active ? 22 : 12} distance={7} color="#eaf6ff" />

      <ModelBoundary>
        <Suspense fallback={<Placeholder />}>
          <CarModel project={project} active={active} envMap={envMap} register={register} />
        </Suspense>
      </ModelBoundary>
    </group>
  )
}

/** The car row: one car per project, each with a clickable engine. */
export default function CarBay() {
  const envMap = useReflections()
  return (
    <group>
      {/* Hangs over the front of the car row, facing the elevator. */}
      <SectionSign title="PROJECTS" subtitle="CAR BAY // BUILDS" position={[0, 4.3, CAR_ROW.z + CAR_ROW.length / 2 + 0.4]} width={3.6} />
      {projects.map((project, index) => (
        <Car key={project.id} project={project} index={index} envMap={envMap} />
      ))}
    </group>
  )
}

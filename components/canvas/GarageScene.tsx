import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { DefaultLoadingManager, DoubleSide, Mesh, type Texture } from 'three'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import CarBay from './CarBay'
import EducationWall from './EducationWall'
import ElevatorDoors, { DOOR_HEIGHT, DOOR_WIDTH } from './ElevatorDoors'
import PlayerController from './PlayerController'
import { clampToRoom, EYE_HEIGHT, ROOM } from './room'
import SuitBay from './SuitBay'
import Workstation from './Workstation'

const START_Z = 3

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
      {/* Floor: click it to walk there. */}
      <mesh
        position={[0, -0.1, -depth / 2]}
        onClick={(e) => {
          const state = useGarageStore.getState()
          // e.delta is how far the pointer travelled: ignore drag-to-look.
          if (e.delta < 6 && state.canMove && !isBusy(state)) state.walkTo(clampToRoom(e.point.x, e.point.z))
        }}
      >
        <boxGeometry args={[width, 0.2, depth]} />
        <meshStandardMaterial color="#3a3f47" roughness={0.8} metalness={0.1} />
      </mesh>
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
      {/* Each light costs every pixel, so keep the count low. */}
      {[-4, -11, -18].flatMap((z) =>
        [-3.5, 3.5].map((x) => (
          <pointLight key={`${x},${z}`} position={[x, height - 0.5, z]} intensity={50} color="#e8f4ff" />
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

/** Reports model download progress to the intro screen. */
function useLoadProgress() {
  useEffect(() => {
    const { setLoadProgress } = useGarageStore.getState()
    // Only report whole-percent steps, so the intro is not re-rendered for every file.
    DefaultLoadingManager.onProgress = (_url, loaded, total) => {
      const progress = total ? Math.floor((loaded / total) * 100) / 100 : 0
      if (progress !== useGarageStore.getState().loadProgress) setLoadProgress(progress)
    }
    DefaultLoadingManager.onLoad = () => setLoadProgress(1)
    return () => {
      DefaultLoadingManager.onProgress = () => {}
      DefaultLoadingManager.onLoad = () => {}
    }
  }, [])
}

const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'] as const

/**
 * Once everything has downloaded, prepares the garage while the intro is still up:
 * compiles shaders one mesh per frame (in parallel where the browser supports it),
 * then uploads textures a couple per frame. Clicking Yes then starts without a stall.
 */
function Warmup() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const advance = useThree((s) => s.advance)
  const loaded = useGarageStore((s) => s.loadProgress >= 1)
  const started = useRef(false)

  useEffect(() => {
    if (!loaded || started.current) return
    started.current = true
    let cancelled = false
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    void (async () => {
      // Compile one mesh per frame, so no single step can freeze the intro animation.
      // Meshes that share a shader reuse it, so most of these steps are instant.
      const meshes: Mesh[] = []
      scene.traverse((object) => {
        if (object instanceof Mesh) meshes.push(object)
      })
      for (const mesh of meshes) {
        if (cancelled) return
        await gl.compileAsync(mesh, camera, scene)
        await nextFrame()
      }
      const textures = new Set<Texture>()
      meshes.forEach((object) => {
        for (const material of [object.material].flat())
          for (const slot of TEXTURE_SLOTS) {
            const texture = (material as unknown as Record<string, unknown>)[slot] as Texture | undefined
            if (texture?.isTexture) textures.add(texture)
          }
      })
      for (const [i, texture] of [...textures].entries()) {
        if (cancelled) return
        gl.initTexture(texture)
        if (i % 2 === 1) await nextFrame()
      }
      // One hidden frame readies the glow pass too; the intro still covers the canvas.
      if (!cancelled && useGarageStore.getState().mode === 'INTRO') advance(performance.now())
    })()
    return () => {
      cancelled = true
    }
  }, [loaded, gl, scene, camera, advance])

  return null
}

export default function GarageScene() {
  useLoadProgress()
  // Draw nothing while the intro covers the canvas; models still load meanwhile.
  const frameloop = useGarageStore((s) => (s.mode === 'INTRO' ? 'never' : 'always'))
  return (
    <Canvas frameloop={frameloop} camera={{ position: [0, EYE_HEIGHT, START_Z], rotation: [0, 0, 0], fov: 65 }} dpr={[1, 1.5]}>
      <color attach="background" args={['#05070a']} />
      <hemisphereLight args={['#cfe8ff', '#404040', 1.4]} />
      <Room />
      <ElevatorCab />
      <ElevatorDoors />
      <EducationWall />
      <SuitBay />
      <CarBay />
      <Workstation />
      <PlayerController />
      <Warmup />
      {/* Soft glow on the light strips, suit tubes, rings and hologram zones: only near-white, untoned colours bloom. */}
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.7} />
      </EffectComposer>
    </Canvas>
  )
}

import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { DefaultLoadingManager, DoubleSide, Mesh, SRGBColorSpace, TextureLoader, WebGLRenderTarget, type Texture } from 'three'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { isTouchDevice } from '../ui/touchInput'
import CarBay from './CarBay'
import EducationWall from './EducationWall'
import ElevatorDoors, { DOOR_HEIGHT, DOOR_WIDTH } from './ElevatorDoors'
import GuitarWall from './GuitarWall'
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

/**
 * The view out of the back wall: a racetrack at dusk, framed window and all, behind
 * the cars. It keeps the image's 2.7:1 shape and stands on the floor, which puts the
 * far bend about 1.5 m up, just above the car roofs from eye height. It is unlit, so
 * it reads as daylight outside rather than a poster lit by the garage lights.
 */
const BACK_WINDOW = { url: '/images/back-window.webp', width: 11, aspect: 2000 / 740 }

function BackWindow() {
  const texture = useMemo(() => {
    const t = new TextureLoader().load(BACK_WINDOW.url)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  const height = BACK_WINDOW.width / BACK_WINDOW.aspect
  return (
    <mesh position={[0, height / 2 + 0.02, -ROOM.depth + 0.11]}>
      <planeGeometry args={[BACK_WINDOW.width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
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

      <BackWindow />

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
 * Once everything has downloaded, prepares the garage while the intro is still up,
 * so entering does not stall: compiles every shader, then uploads every texture.
 *
 * The glow effect draws the scene into an off-screen image with tone mapping off,
 * and the browser treats that as a different version of each shader. Compiling
 * against an off-screen target makes these the versions actually used, instead of
 * leaving them all to compile (for seconds, on Windows) at the first real frame.
 */
function Warmup() {
  const get = useThree((s) => s.get)
  const loaded = useGarageStore((s) => s.loadProgress >= 1)
  const started = useRef(false)
  const unmounted = useRef(false)
  useEffect(
    () => () => {
      unmounted.current = true
    },
    [],
  )

  // Runs once, to the end: clicking Yes mid-way must not cancel it.
  useEffect(() => {
    if (!loaded || started.current) return
    started.current = true
    const { gl, scene, camera, advance } = get()
    const { setWarmProgress, setSceneReady } = useGarageStore.getState()
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    // Never hold the visitor back for long, even if a step misbehaves.
    const giveUp = setTimeout(setSceneReady, 20000)
    const stop = () => unmounted.current

    void (async () => {
      const meshes: Mesh[] = []
      scene.traverse((object) => {
        if (object instanceof Mesh) meshes.push(object)
      })
      const target = new WebGLRenderTarget(1, 1)
      // Batches of meshes per frame: most share a shader and reuse it instantly, and
      // the browser compiles new ones in parallel where it supports that.
      const BATCH = 12
      for (let i = 0; i < meshes.length; i += BATCH) {
        if (stop()) return
        const previous = gl.getRenderTarget()
        // Phones have no glow pass, so they draw straight to the screen; match that.
        if (!isTouchDevice) gl.setRenderTarget(target)
        const pending = meshes.slice(i, i + BATCH).map((mesh) => gl.compileAsync(mesh, camera, scene))
        gl.setRenderTarget(previous)
        await Promise.all(pending)
        setWarmProgress(Math.min(0.9, ((i + BATCH) / meshes.length) * 0.9))
        await nextFrame()
      }
      target.dispose()

      const textures = new Set<Texture>()
      meshes.forEach((object) => {
        for (const material of [object.material].flat())
          for (const slot of TEXTURE_SLOTS) {
            const texture = (material as unknown as Record<string, unknown>)[slot] as Texture | undefined
            if (texture?.isTexture) textures.add(texture)
          }
      })
      for (const [i, texture] of [...textures].entries()) {
        if (stop()) return
        gl.initTexture(texture)
        if (i % 4 === 3) await nextFrame()
      }
      // One frame, hidden behind the intro, readies the glow pass itself.
      if (!stop() && useGarageStore.getState().mode === 'INTRO') advance(performance.now())
      clearTimeout(giveUp)
      if (!stop()) setSceneReady()
    })()
  }, [loaded, get])

  return null
}

export default function GarageScene() {
  useLoadProgress()
  // Draw nothing while the intro covers the canvas, or until the garage is prepared;
  // models still load and shaders still compile meanwhile.
  const frameloop = useGarageStore((s) => (s.mode === 'INTRO' || !s.sceneReady ? 'never' : 'always'))
  return (
    <Canvas flat={isTouchDevice} frameloop={frameloop} camera={{ position: [0, EYE_HEIGHT, START_Z], rotation: [0, 0, 0], fov: 65 }} dpr={isTouchDevice ? 1 : [1, 1.5]}>
      <color attach="background" args={['#05070a']} />
      <hemisphereLight args={['#cfe8ff', '#404040', 1.4]} />
      <Room />
      <ElevatorCab />
      <ElevatorDoors />
      <EducationWall />
      <GuitarWall />
      <SuitBay />
      <CarBay />
      <Workstation />
      <PlayerController />
      <Warmup />
      {/* Phones skip the glow pass and render at base resolution: both cost the most on a phone GPU. */}
      {!isTouchDevice && (
        <>
        {/* Soft glow on the light strips, suit tubes, rings and hologram zones: only near-white, untoned colours bloom. */}
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.7} />
        </EffectComposer>
        </>
      )}
    </Canvas>
  )
}

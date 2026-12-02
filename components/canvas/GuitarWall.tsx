import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { Box3, Mesh, MeshStandardMaterial, Vector3, type Texture } from 'three'
import { EDUCATION_WALL_X } from './EducationWall'
import { useGLTF } from './models'
import { useReflections } from './useReflections'

/** Bona's guitars, hung on the education wall to the left of the Grossmont frame (seen from the room). */
const GUITARS = [
  { model: 'guitar_rock_electric_tlou_part_ii', z: -11.15, tilt: 0.06 },
  { model: 'guitar_jazz_electric_tlou_part_ii', z: -12.15, tilt: -0.04 },
  { model: 'guitar_nylon_stringed_tlou_part_ii', z: -13.15, tilt: 0.05 },
]
// A little larger than life, so they hold their own beside the 2 m frames.
const LENGTH = 1.25
const HOOK_HEIGHT = 2.75

function Guitar({ model, envMap }: { model: string; envMap: Texture }) {
  const { scene: source } = useGLTF(`/models/${model}.glb`)
  const { scene, scale, offset } = useMemo(() => {
    const scene = source.clone(true)
    scene.traverse((child) => {
      if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
        child.material = child.material.clone()
        child.material.envMap = envMap
      }
    })
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    // Hang from the top of the headstock.
    return { scene, scale: LENGTH / size.y, offset: new Vector3(-center.x, -box.max.y, -center.z) }
  }, [source, envMap])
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

export default function GuitarWall() {
  const envMap = useReflections()
  return (
    <group>
      {GUITARS.map(({ model, z, tilt }) => (
        // The wall faces -x, so turn each guitar to face the room.
        <group key={model} position={[EDUCATION_WALL_X - 0.08, HOOK_HEIGHT, z]} rotation={[0, -Math.PI / 2, 0]}>
          {/* Wall hook. */}
          <mesh position={[0, 0.02, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.1, 12]} />
            <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.3} />
          </mesh>
          <group rotation={[0, 0, tilt]}>
            <ModelBoundary>
              <Suspense fallback={null}>
                <Guitar model={model} envMap={envMap} />
              </Suspense>
            </ModelBoundary>
          </group>
        </group>
      ))}
    </group>
  )
}

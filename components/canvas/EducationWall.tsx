import { useCursor } from '@react-three/drei'
import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { education, type School } from '../../data/portfolioData'
import { isBusy, useGarageStore } from '../../store/useGarageStore'
import { EYE_HEIGHT, ROOM } from './room'

const FRAME = { width: 2, height: 1.5, y: 2.1 }
const WALL_X = ROOM.width / 2 - 0.1
/** The education wall's surface, shared with the guitars hung beside the frames. */
export const EDUCATION_WALL_X = WALL_X
const VIEW_DISTANCE = 2.8

/** Where the camera goes to look at a frame on the right wall. */
export const FRAME_VIEW = {
  x: WALL_X - VIEW_DISTANCE,
  yaw: -Math.PI / 2,
  // Look a little below the frame centre so the popup does not cover it.
  pitch: Math.atan2(FRAME.y - EYE_HEIGHT - 0.6, VIEW_DISTANCE),
}

/** The print inside a frame: the school logo if present, otherwise its name. */
function useSchoolTexture({ name, logo, accent }: School) {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 768
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { canvas, texture }
  }, [])

  useEffect(() => {
    const context = canvas.getContext('2d')!
    const paint = (image?: HTMLImageElement) => {
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, 1024, 768)
      context.fillStyle = accent
      context.fillRect(0, 600, 1024, 168)

      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillStyle = '#ffffff'
      context.font = 'bold 56px Georgia, serif'
      context.fillText(name, 512, 684, 960)

      if (image) {
        const scale = Math.min(860 / image.width, 480 / image.height)
        const width = image.width * scale
        const height = image.height * scale
        context.drawImage(image, 512 - width / 2, 300 - height / 2, width, height)
      } else {
        context.fillStyle = accent
        context.font = 'bold 190px Georgia, serif'
        context.fillText(name.split(' ').map((word) => word[0]).join(''), 512, 300, 860)
      }
      texture.needsUpdate = true
    }

    paint()
    const image = new Image()
    image.onload = () => paint(image)
    image.src = logo
    return () => {
      image.onload = null
    }
  }, [canvas, texture, name, logo, accent])

  return texture
}

function Frame({ school }: { school: School }) {
  const texture = useSchoolTexture(school)
  const viewSchool = useGarageStore((s) => s.viewSchool)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  return (
    <group
      position={[WALL_X, FRAME.y, school.wallZ]}
      rotation={[0, -Math.PI / 2, 0]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        // e.delta is how far the pointer travelled: ignore drag-to-look.
        const state = useGarageStore.getState()
        if (e.delta < 6 && state.canMove && !isBusy(state)) viewSchool(school.id)
      }}
    >
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[FRAME.width + 0.18, FRAME.height + 0.18, 0.08]} />
        <meshStandardMaterial
          color="#1a1512"
          metalness={0.5}
          roughness={0.4}
          emissive="#22d3ee"
          emissiveIntensity={hovered ? 0.8 : 0}
        />
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[FRAME.width, FRAME.height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function EducationWall() {
  return (
    <group>
      {education.map((school) => (
        <Frame key={school.id} school={school} />
      ))}
    </group>
  )
}

import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

type Vec3 = [number, number, number]

/** A glowing holographic label that names a section of the garage. */
export default function SectionSign({
  title,
  subtitle,
  position,
  rotation = [0, 0, 0],
  width = 1.4,
  lit = false,
}: {
  title: string
  subtitle: string
  position: Vec3
  rotation?: Vec3
  width?: number
  lit?: boolean
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 256
    const c = canvas.getContext('2d')!
    // Dark glass behind the text, so it reads against anything behind it (the bright back window, say).
    c.fillStyle = 'rgba(2, 14, 22, 0.82)'
    c.fillRect(12, 12, 1000, 232)
    c.strokeStyle = '#67e8f9'
    c.lineWidth = 8
    c.strokeRect(12, 12, 1000, 232)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#e0fbff'
    c.font = 'bold 108px monospace'
    c.fillText(title, 512, 112, 960)
    c.fillStyle = '#67e8f9'
    c.font = '40px monospace'
    c.fillText(subtitle, 512, 200, 960)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [title, subtitle])

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={texture} transparent opacity={lit ? 1 : 0.92} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

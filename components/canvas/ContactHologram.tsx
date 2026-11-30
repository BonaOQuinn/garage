import { useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, EdgesGeometry, PlaneGeometry, SRGBColorSpace, type Group } from 'three'
import { contact } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

/** Where the hologram floats, in the desk's own layout (screens facing -x), and its size in metres. */
export const HOLOGRAM = { x: -0.35, y: 2.35, width: 1.6, height: 1.4 }

const ROW = { width: 1.4, height: 0.2, gap: 0.06 }
const CYAN = '#67e8f9'

/** Draws text onto a canvas and returns it as a texture. */
function textTexture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function rowTexture(label: string, detail: string, hovered: boolean) {
  return textTexture(1400, 200, (c) => {
    c.fillStyle = hovered ? 'rgba(103,232,249,0.9)' : 'rgba(8,47,73,0.55)'
    c.fillRect(0, 0, 1400, 200)
    c.strokeStyle = CYAN
    c.lineWidth = 6
    c.strokeRect(3, 3, 1394, 194)
    c.textBaseline = 'middle'
    c.fillStyle = hovered ? '#020b10' : '#e0fbff'
    c.font = 'bold 78px monospace'
    c.fillText(label.toUpperCase(), 50, 104)
    c.textAlign = 'right'
    c.font = '58px monospace'
    c.fillText(detail, 1350, 104)
  })
}

/** One clickable line of the hologram. */
function HoloRow({ y, label, detail, onPress }: { y: number; label: string; detail: string; onPress: () => void }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const textures = useMemo(() => [rowTexture(label, detail, false), rowTexture(label, detail, true)], [label, detail])
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  return (
    <mesh
      position={[0, y, 0.01]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        if (e.delta < 6) onPress()
      }}
    >
      <planeGeometry args={[ROW.width, ROW.height]} />
      <meshBasicMaterial map={textures[hovered ? 1 : 0]} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

/**
 * Bona's links, projected as a hologram over the desk while it is open. Clicking a
 * row opens that link in a new tab; keyboard and screen-reader users get the same
 * links from ContactLinksA11y.
 */
export default function ContactHologram() {
  const open = useGarageStore((s) => s.contactOpen)
  const viewContact = useGarageStore((s) => s.viewContact)
  const panel = useRef<Group>(null)
  const openedAt = useRef(0)

  const { header, frame } = useMemo(
    () => ({
      header: textTexture(1400, 260, (c) => {
        c.textBaseline = 'middle'
        c.fillStyle = CYAN
        c.font = '54px monospace'
        c.fillText('S E C U R E   C H A N N E L S', 10, 60)
        c.fillStyle = '#ffffff'
        c.font = 'bold 96px monospace'
        c.fillText('Get in touch with Bona', 10, 180)
      }),
      frame: new EdgesGeometry(new PlaneGeometry(HOLOGRAM.width, HOLOGRAM.height)),
    }),
    [],
  )

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && viewContact(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open, viewContact])

  // Unfold from a thin line once the camera has mostly arrived, with a brief flicker.
  useFrame(({ clock }) => {
    if (!panel.current) return
    if (openedAt.current === 0) openedAt.current = clock.elapsedTime
    const t = clock.elapsedTime - openedAt.current - 0.7
    const grow = Math.min(1, Math.max(0.02, t / 0.4))
    panel.current.scale.set(1, grow, 1)
    panel.current.visible = t > 0
  })
  useEffect(() => {
    if (!open) openedAt.current = 0
  }, [open])

  if (!open) return null
  const top = HOLOGRAM.height / 2
  const rows = contact.map((link) => ({
    label: link.label,
    detail: `${link.handle} ↗`,
    onPress: () => window.open(link.url, '_blank', 'noopener,noreferrer'),
  }))

  return (
    <group position={[HOLOGRAM.x, HOLOGRAM.y, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <group ref={panel} visible={false}>
        {/* Mostly solid and drawn first, writing depth, so signs behind cannot draw over the text. */}
        <mesh renderOrder={-1}>
          <planeGeometry args={[HOLOGRAM.width, HOLOGRAM.height]} />
          <meshBasicMaterial color="#04202b" transparent opacity={0.82} toneMapped={false} side={2} />
        </mesh>
        {/* Lines catch clicks from far away, so the outline ignores them. */}
        <lineSegments geometry={frame} raycast={() => null}>
          <lineBasicMaterial color={CYAN} toneMapped={false} />
        </lineSegments>
        <mesh position={[0, top - 0.18, 0.01]}>
          <planeGeometry args={[ROW.width, 0.26]} />
          <meshBasicMaterial map={header} transparent toneMapped={false} depthWrite={false} />
        </mesh>
        {rows.map((row, i) => (
          <HoloRow key={row.label} y={top - 0.47 - i * (ROW.height + ROW.gap)} {...row} />
        ))}
        <group position={[-(ROW.width - 0.45) / 2, -top + 0.13, 0]} scale={[0.45 / ROW.width, 0.75, 1]}>
          <HoloRow y={0} label="Log off" detail="" onPress={() => viewContact(false)} />
        </group>
      </group>
    </group>
  )
}

import { useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, EdgesGeometry, PlaneGeometry, SRGBColorSpace, type Group } from 'three'
import { contact } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

/** Where the hologram floats, in the desk's own layout (screens facing -x), and its size in metres. */
export const HOLOGRAM = { x: -0.35, y: 2.35, width: 1.6, height: 1.4 }

const ROW = { width: 1.4, height: 0.2, gap: 0.06 }
const LOG_OFF = { width: 0.42, height: 0.14 }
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

/** A row or button face, drawn at 1000 pixels per metre so text keeps its shape at any size. */
function rowTexture(label: string, detail: string, hovered: boolean, width: number, height: number) {
  const w = Math.round(width * 1000)
  const h = Math.round(height * 1000)
  return textTexture(w, h, (c) => {
    c.fillStyle = hovered ? 'rgba(103,232,249,0.9)' : 'rgba(8,47,73,0.55)'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = CYAN
    c.lineWidth = 6
    c.strokeRect(3, 3, w - 6, h - 6)
    c.textBaseline = 'middle'
    c.fillStyle = hovered ? '#020b10' : '#e0fbff'
    c.font = `bold ${Math.round(h * 0.39)}px monospace`
    if (!detail) {
      // A plain button: label centred.
      c.textAlign = 'center'
      c.fillText(label.toUpperCase(), w / 2, h * 0.52)
      return
    }
    c.fillText(label.toUpperCase(), 50, h * 0.52)
    c.textAlign = 'right'
    c.font = `${Math.round(h * 0.29)}px monospace`
    c.fillText(detail, w - 50, h * 0.52)
  })
}

/** One clickable line of the hologram. */
function HoloRow({
  x = 0,
  y,
  width = ROW.width,
  height = ROW.height,
  label,
  detail,
  onPress,
}: {
  x?: number
  y: number
  width?: number
  height?: number
  label: string
  detail: string
  onPress: () => void
}) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const textures = useMemo(
    () => [rowTexture(label, detail, false, width, height), rowTexture(label, detail, true, width, height)],
    [label, detail, width, height],
  )
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  return (
    <mesh
      position={[x, y, 0.01]}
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
      <planeGeometry args={[width, height]} />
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
        {/* Lined up with the rows' left edge, with the same gap below the last row as between rows. */}
        <HoloRow
          x={-ROW.width / 2 + LOG_OFF.width / 2}
          y={top - 0.47 - contact.length * (ROW.height + ROW.gap) + (ROW.height - LOG_OFF.height) / 2}
          width={LOG_OFF.width}
          height={LOG_OFF.height}
          label="Log off"
          detail=""
          onPress={() => viewContact(false)}
        />
      </group>
    </group>
  )
}

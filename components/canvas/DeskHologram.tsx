import { useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BoxGeometry,
  CanvasTexture,
  EdgesGeometry,
  MathUtils,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Texture,
} from 'three'
import { about, contact, quote, resume } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'
import { faceAt } from '../ui/deskFaces'
import { isTouchDevice } from '../ui/touchInput'

/** Where the cube floats, in the desk's own layout (screens facing -x), and its edge length in metres. */
export const HOLOGRAM = { x: 0.05, y: 2.65, size: 1.5 }

const HALF = HOLOGRAM.size / 2
const ROW = { width: 1.34, height: 0.2, gap: 0.06 }
const CYAN = '#67e8f9'
const QUARTER = Math.PI / 2
const PHOTO_SECONDS = 2
const FADE_SECONDS = 0.4


function downloadPdf(url: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = 'Bona_OQuinn_Resume.pdf'
  link.click()
}

/** Draws onto a canvas and returns it as a texture. */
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

/** Splits text into lines that fit `maxWidth` pixels in the context's current font. */
function wrap(c: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (c.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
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

/** One clickable hologram button or row. */
function HoloRow({
  x = 0,
  y,
  width = ROW.width,
  height = ROW.height,
  label,
  detail = '',
  onPress,
}: {
  x?: number
  y: number
  width?: number
  height?: number
  label: string
  detail?: string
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
        // e.delta is how far the pointer moved: a drag to turn the cube is not a press.
        if (e.delta < 6) onPress()
      }}
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={textures[hovered ? 1 : 0]} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

/** A flat text panel on a face. */
function TextPanel({ texture, x = 0, y, width, height }: { texture: Texture; x?: number; y: number; width: number; height: number }) {
  return (
    <mesh position={[x, y, 0.01]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

function headerTexture(label: string, title: string, subtitle?: string) {
  return textTexture(1340, 340, (c) => {
    c.textBaseline = 'middle'
    c.fillStyle = CYAN
    c.font = '46px monospace'
    c.fillText(label.split('').join(' '), 4, 50)
    c.fillStyle = '#ffffff'
    c.font = 'bold 104px "Segoe UI", system-ui, sans-serif'
    c.fillText(title, 0, 160)
    if (subtitle) {
      c.fillStyle = '#a5f3fc'
      c.font = '56px "Segoe UI", system-ui, sans-serif'
      c.fillText(subtitle, 2, 270)
    }
  })
}

/** Your photos, cropped to fill the frame, crossfading every two seconds. */
function PhotoFrame({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  const textures = useMemo(() => {
    const loader = new TextureLoader()
    return about.photos.map((url) => {
      const texture = loader.load(url, (texture) => {
        // Crop to the frame's shape instead of stretching.
        const image = texture.image as HTMLImageElement
        const frame = width / height
        const photo = image.width / image.height
        if (photo > frame) {
          texture.repeat.set(frame / photo, 1)
          texture.offset.set((1 - frame / photo) / 2, 0)
        } else {
          texture.repeat.set(1, photo / frame)
          texture.offset.set(0, (1 - photo / frame) / 2)
        }
        texture.needsUpdate = true
      })
      texture.colorSpace = SRGBColorSpace
      return texture
    })
  }, [width, height])
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  const front = useMemo(() => new MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }), [])
  const back = useMemo(() => new MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }), [])
  const frame = useMemo(() => new EdgesGeometry(new PlaneGeometry(width, height)), [width, height])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const index = Math.floor(t / PHOTO_SECONDS) % textures.length
    const previous = (index + textures.length - 1) % textures.length
    const fade = Math.min(1, (t % PHOTO_SECONDS) / FADE_SECONDS)
    if (front.map !== textures[index]) {
      front.map = textures[index]
      front.needsUpdate = true
    }
    if (back.map !== textures[previous]) {
      back.map = textures[previous]
      back.needsUpdate = true
    }
    front.opacity = fade
    back.opacity = 1 - fade
  })

  return (
    <group position={[x, y, 0.01]}>
      <mesh material={back}>
        <planeGeometry args={[width, height]} />
      </mesh>
      <mesh material={front} position={[0, 0, 0.002]}>
        <planeGeometry args={[width, height]} />
      </mesh>
      <lineSegments geometry={frame} position={[0, 0, 0.004]} raycast={() => null}>
        <lineBasicMaterial color={CYAN} toneMapped={false} />
      </lineSegments>
    </group>
  )
}

function AboutFace() {
  const textures = useMemo(
    () => ({
      header: headerTexture('ABOUT', about.name, about.tagline),
      body: textTexture(740, 760, (c) => {
        c.textBaseline = 'top'
        c.fillStyle = '#e0fbff'
        c.font = '44px "Segoe UI", system-ui, sans-serif'
        let y = 6
        for (const paragraph of about.paragraphs) {
          for (const line of wrap(c, paragraph, 720)) {
            c.fillText(line, 6, y)
            y += 58
          }
          y += 30
        }
      }),
    }),
    [],
  )
  return (
    <>
      <TextPanel texture={textures.header} y={HALF - 0.25} width={1.34} height={0.34} />
      <PhotoFrame x={-HALF + 0.08 + 0.26} y={-0.15} width={0.52} height={0.69} />
      <TextPanel texture={textures.body} x={0.3} y={-0.16} width={0.74} height={0.76} />
    </>
  )
}

function ContactFace() {
  const header = useMemo(() => headerTexture('SECURE CHANNELS', 'Get in touch with Bona'), [])
  const firstRow = HALF - 0.55
  return (
    <>
      <TextPanel texture={header} y={HALF - 0.25} width={1.34} height={0.34} />
      {contact.map((link, i) => (
        <HoloRow
          key={link.url}
          y={firstRow - i * (ROW.height + ROW.gap)}
          label={link.label}
          detail={`${link.handle} ↗`}
          onPress={() => window.open(link.url, '_blank', 'noopener,noreferrer')}
        />
      ))}
    </>
  )
}

/** A picture of the resume's first page, framed. */
function ResumePreview({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  const texture = useMemo(() => {
    const t = new TextureLoader().load(resume.preview)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  const frame = useMemo(() => new EdgesGeometry(new PlaneGeometry(width, height)), [width, height])
  return (
    <group position={[x, y, 0.01]}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <lineSegments geometry={frame} position={[0, 0, 0.002]} raycast={() => null}>
        <lineBasicMaterial color={CYAN} toneMapped={false} />
      </lineSegments>
    </group>
  )
}

function ResumeFace() {
  const textures = useMemo(
    () => ({
      header: headerTexture('RESUME', "Bona O'Quinn", 'Computer Science · SDSU'),
      notes: textTexture(680, 300, (c) => {
        c.textBaseline = 'top'
        c.font = '40px "Segoe UI", system-ui, sans-serif'
        resume.highlights.forEach((line, i) => {
          c.fillStyle = CYAN
          c.fillRect(6, 22 + i * 92, 12, 12)
          c.fillStyle = '#e0fbff'
          for (const [j, part] of wrap(c, line, 630).entries()) c.fillText(part, 34, 8 + i * 92 + j * 46)
        })
      }),
    }),
    [],
  )
  const columnX = 0.32
  return (
    <>
      <TextPanel texture={textures.header} y={HALF - 0.25} width={1.34} height={0.34} />
      <ResumePreview x={-HALF + 0.08 + 0.28} y={-0.17} width={0.56} height={0.725} />
      <TextPanel texture={textures.notes} x={columnX} y={0.02} width={0.68} height={0.3} />
      <HoloRow x={columnX} y={-0.27} width={0.68} height={0.17} label="Open resume" detail="PDF ↗" onPress={() => window.open(resume.pdf, '_blank', 'noopener,noreferrer')} />
      <HoloRow x={columnX} y={-0.49} width={0.68} height={0.17} label="Download" detail="PDF ↓" onPress={() => downloadPdf(resume.pdf)} />
    </>
  )
}

function QuoteFace() {
  const texture = useMemo(
    () =>
      textTexture(1340, 1340, (c) => {
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold 128px monospace'
        c.shadowColor = 'rgba(103,232,249,0.9)'
        c.shadowBlur = 28
        quote.forEach((line, i) => {
          c.fillStyle = i === quote.length - 1 ? '#ffffff' : '#a5f3fc'
          c.fillText(line, 670, 670 + (i - (quote.length - 1) / 2) * 190)
        })
      }),
    [],
  )
  return <TextPanel texture={texture} y={0} width={1.34} height={1.34} />
}

const FACE_CONTENT = { About: AboutFace, Resume: ResumeFace, Contact: ContactFace, Quote: QuoteFace }

/** One side of the cube: a dark glass panel with an outline, and its content. */
function Face({ index, onGrab }: { index: number; onGrab: (e: ThreeEvent<PointerEvent>) => void }) {
  const angle = index * QUARTER
  const outline = useMemo(() => new EdgesGeometry(new PlaneGeometry(HOLOGRAM.size, HOLOGRAM.size)), [])
  return (
    <group position={[Math.sin(angle) * HALF, 0, Math.cos(angle) * HALF]} rotation={[0, angle, 0]}>
      {/* Drawn first and writing depth, so the faces behind and the room do not show through the text. */}
      <mesh renderOrder={-1} onPointerDown={onGrab}>
        <planeGeometry args={[HOLOGRAM.size, HOLOGRAM.size]} />
        <meshBasicMaterial color="#04202b" transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <lineSegments geometry={outline} raycast={() => null}>
        <lineBasicMaterial color={CYAN} toneMapped={false} />
      </lineSegments>
      {(() => {
        const Content = FACE_CONTENT[faceAt(index)]
        return <Content />
      })()}
    </group>
  )
}

/**
 * The desk's hologram: a cube with About, Resume, Contact and Quote sides. Drag it,
 * use the arrows under it or the arrow keys to turn it; it snaps to a face.
 */
export default function DeskHologram() {
  const open = useGarageStore((s) => s.contactOpen)
  const viewContact = useGarageStore((s) => s.viewContact)
  const spin = useRef<Group>(null)
  const unfold = useRef<Group>(null)
  const openedAt = useRef(0)
  const drag = useRef<{ x: number; rotation: number } | null>(null)
  // Shared with the phone panel, which shows the same side as readable text.
  const face = useGarageStore((s) => s.deskFace)
  const setFace = useGarageStore((s) => s.setDeskFace)
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(HOLOGRAM.size, HOLOGRAM.size, HOLOGRAM.size)), [])

  useEffect(() => {
    if (!open) {
      openedAt.current = 0
      return
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') viewContact(false)
      if (e.key === 'ArrowRight') setFace((f) => f + 1)
      if (e.key === 'ArrowLeft') setFace((f) => f - 1)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [open, viewContact])

  const grab = (e: ThreeEvent<PointerEvent>) => {
    if (!spin.current) return
    drag.current = { x: e.nativeEvent.clientX, rotation: spin.current.rotation.y }
    const move = (ev: PointerEvent) => {
      if (drag.current && spin.current) spin.current.rotation.y = drag.current.rotation + (ev.clientX - drag.current.x) * 0.008
    }
    const release = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', release)
      if (spin.current) setFace(Math.round(-spin.current.rotation.y / QUARTER))
      drag.current = null
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', release)
  }

  useFrame(({ clock }, delta) => {
    if (unfold.current) {
      // Unfold from a thin line once the camera has mostly arrived.
      if (openedAt.current === 0) openedAt.current = clock.elapsedTime
      const t = clock.elapsedTime - openedAt.current - 0.7
      unfold.current.scale.set(1, Math.min(1, Math.max(0.02, t / 0.4)), 1)
      unfold.current.visible = t > 0
    }
    if (spin.current && !drag.current) {
      spin.current.rotation.y = MathUtils.damp(spin.current.rotation.y, -face * QUARTER, 6, delta)
    }
  })

  if (!open) return null
  const controlsY = -HALF - 0.17

  return (
    <group position={[HOLOGRAM.x, HOLOGRAM.y, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <group ref={unfold} visible={false}>
        <group ref={spin}>
          {[0, 1, 2, 3].map((i) => (
            <Face key={i} index={i} onGrab={grab} />
          ))}
          <lineSegments geometry={edges} raycast={() => null}>
            <lineBasicMaterial color={CYAN} toneMapped={false} transparent opacity={0.6} />
          </lineSegments>
        </group>
        {/* Controls stay facing the visitor while the cube turns above them. Phones use the panel's own buttons. */}
        {!isTouchDevice && (
        <group position={[0, controlsY, HALF]}>
          <HoloRow x={-0.5} y={0} width={0.24} height={0.16} label="◀" onPress={() => setFace((f) => f - 1)} />
          <HoloRow x={0} y={0} width={0.6} height={0.16} label={`Next: ${faceAt(face + 1)}`} onPress={() => setFace((f) => f + 1)} />
          <HoloRow x={0.5} y={0} width={0.24} height={0.16} label="▶" onPress={() => setFace((f) => f + 1)} />
          <HoloRow x={0} y={-0.21} width={0.42} height={0.14} label="Log off" onPress={() => viewContact(false)} />
        </group>
        )}
      </group>
    </group>
  )
}

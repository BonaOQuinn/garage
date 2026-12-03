import { useEffect, useRef, type ReactNode, type RefObject } from 'react'

export interface HudVoice {
  speaking: boolean
  /** Counts spoken words, so the HUD can kick on each one. */
  beat: RefObject<number>
}

// All geometry is in the coordinates of a 447 x 447 reference drawing.
const C = 224

/** Point at radius r, with the angle in degrees clockwise from 12 o'clock. */
function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)]
}

function arc(r: number, from: number, to: number) {
  const [x1, y1] = polar(r, from)
  const [x2, y2] = polar(r, to)
  return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`
}

function Arc({ r, from, to, color = '#6fd6ee', width = 1, opacity = 1, dash }: {
  r: number
  from: number
  to: number
  color?: string
  width?: number
  opacity?: number
  dash?: string
}) {
  return (
    <path d={arc(r, from, to)} fill="none" stroke={color} strokeWidth={width} opacity={opacity} strokeDasharray={dash} />
  )
}

function Ticks({ from, to, step, inner, outer, width = 1, opacity = 0.6 }: {
  from: number
  to: number
  step: number
  inner: number
  outer: number
  width?: number
  opacity?: number
}) {
  const lines = []
  for (let a = from; a <= to; a += step) {
    const [x1, y1] = polar(inner, a)
    const [x2, y2] = polar(outer, a)
    lines.push(<line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />)
  }
  return (
    <g stroke="#7fdcf2" strokeWidth={width} opacity={opacity}>
      {lines}
    </g>
  )
}

/**
 * How each layer moves while F.R.I.D.A.Y. talks. Every layer swings around its
 * drawn position, so the HUD returns to the reference pose when he is quiet.
 */
const MOTION = {
  outer: { swing: 14, speed: 1.3, grow: 0.025 },
  brackets: { swing: -9, speed: 2.1, grow: 0.045 },
  ticks: { swing: 24, speed: 0.9, grow: 0.02 },
  band: { swing: -38, speed: 1.7, grow: 0.05 },
  left: { swing: 30, speed: 2.4, grow: 0.04 },
  orange: { swing: -22, speed: 3.1, grow: 0.03 },
  dots: { swing: 28, speed: 2.7, grow: 0.02 },
  core: { swing: 40, speed: 1.1, grow: 0.06 },
}

type LayerName = keyof typeof MOTION

function useHudMotion({ speaking, beat }: HudVoice) {
  const layers = useRef<Partial<Record<LayerName, SVGGElement>>>({})
  // A soft glow behind the rings. Only its opacity changes, which the browser can do
  // without redrawing the rings (a per-frame CSS drop-shadow forced a full redraw).
  const glow = useRef<HTMLDivElement>(null)
  const talking = useRef(speaking)
  talking.current = speaking

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let level = 0
    let kick = 0
    let heard = beat.current

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05)
      const t = now / 1000
      last = now
      level += ((talking.current ? 1 : 0) - level) * (1 - Math.exp(-6 * delta))
      if (beat.current !== heard) {
        heard = beat.current
        kick = 1
      }
      kick *= Math.exp(-9 * delta)

      // The Web Speech API exposes no volume, so fake a speech-like wobble.
      const voice = level * (Math.abs(Math.sin(t * 11) * Math.sin(t * 6.3)) * 0.8 + kick * 0.6)
      for (const [name, element] of Object.entries(layers.current)) {
        const { swing, speed, grow } = MOTION[name as LayerName]
        const angle = level * swing * Math.sin(t * speed)
        const scale = 1 + voice * grow
        element.setAttribute(
          'transform',
          `translate(${C} ${C}) rotate(${angle}) scale(${scale}) translate(${-C} ${-C})`,
        )
      }
      if (glow.current) glow.current.style.opacity = String(0.35 + voice * 0.65)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [beat])

  const layer = (name: LayerName) => (element: SVGGElement | null) => {
    if (element) layers.current[name] = element
    else delete layers.current[name]
  }
  return { glow, layer }
}

function Layer({ attach, children }: { attach: (element: SVGGElement | null) => void; children: ReactNode }) {
  return <g ref={attach}>{children}</g>
}

/** Faint schematic clutter behind the rings, filling the whole screen. */
export function HudBackdrop() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="hud-bg" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#12333d" />
          <stop offset="55%" stopColor="#0a1e27" />
          <stop offset="100%" stopColor="#030a0f" />
        </radialGradient>
        <pattern id="hud-blueprint" width="260" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#5fb4c8" strokeWidth="0.7" opacity="0.16">
            <path d="M0 34H96V92H150V0M170 40h70v46h-70zM20 120h58v70H20zM96 150h120v22H96zM150 92v58M216 172v48M0 205h60" />
            <path d="M28 128h42M28 136h30M28 144h38M104 158h80M104 164h56M178 50h52M178 58h40M178 66h46" />
            <circle cx="128" cy="196" r="17" />
            <circle cx="128" cy="196" r="9" strokeDasharray="2 3" />
            <path d="M232 100v60M226 106h12M226 118h12M226 130h12M226 142h12" />
          </g>
          <g fill="#7ecbdc" opacity="0.2" fontFamily="monospace" fontSize="6">
            <text x="8" y="26">TOP SECRET CLEARANCE</text>
            <text x="172" y="34">CATEGORY 07-A</text>
            <text x="98" y="140">SYS.DIAG 4471</text>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hud-bg)" />
      <rect width="100%" height="100%" fill="url(#hud-blueprint)" />
    </svg>
  )
}

export default function JarvisHud({ className, ...voice }: HudVoice & { className?: string }) {
  const { glow, layer } = useHudMotion(voice)
  const dots = [-32, -23, -14, -4, 5, 13]

  return (
    <div className={`relative aspect-square shrink-0 ${className ?? 'w-[min(60dvh,90vw,540px)] short:w-[min(42dvh,40vw)]'}`} aria-hidden>
    <div
      ref={glow}
      className="absolute inset-[6%] rounded-full opacity-35 will-change-[opacity]"
      style={{ background: 'radial-gradient(circle, rgba(80,200,240,0.45) 0%, rgba(80,200,240,0.18) 45%, transparent 70%)' }}
    />
    <svg viewBox="30 30 388 388" className="relative h-full w-full">
      {/* Faint gear drawing behind the name. */}
      <g fill="none" stroke="#6fb9c9" opacity="0.22">
        <circle cx={C} cy={C} r="66" />
        <circle cx={C} cy={C} r="58" strokeWidth="6" strokeDasharray="3 4" />
        <circle cx={C} cy={C} r="40" />
        <circle cx={C} cy={C} r="22" strokeDasharray="8 5" />
        <path d={`M ${C - 85} ${C}H${C + 85}M${C} ${C - 85}V${C + 85}`} />
      </g>

      <Layer attach={layer('outer')}>
        <Arc r={178} from={-62} to={58} width={2.5} color="#8fe6f7" />
        <Arc r={172} from={-48} to={22} width={6} color="#4fb9d6" opacity={0.85} />
        <Arc r={178} from={66} to={160} width={1.2} opacity={0.8} />
        <Arc r={178} from={172} to={290} width={1.2} opacity={0.8} />
        <Arc r={170} from={96} to={205} width={5} color="#2f8ba8" opacity={0.8} />
        <Arc r={165} from={0} to={359.9} width={0.8} opacity={0.5} />
        <Arc r={184} from={205} to={250} width={0.8} opacity={0.5} />
        <Arc r={184} from={20} to={75} width={0.8} opacity={0.5} />
      </Layer>

      <Layer attach={layer('brackets')}>
        <Arc r={171} from={256} to={284} width={11} color="#d7f8ff" dash="22 3 34 3" />
        <Arc r={161} from={250} to={290} width={2} color="#bff1fd" />
        <Arc r={169} from={64} to={104} width={10} color="#bdeefa" dash="30 4 12 4" opacity={0.9} />
        <Arc r={159} from={55} to={118} width={2} color="#9fe4f5" />
        <Arc r={176} from={318} to={334} width={7} color="#a8ecfb" />
      </Layer>

      <Layer attach={layer('ticks')}>
        <Ticks from={0} to={357} step={3} inner={147} outer={156} opacity={0.4} />
        <Ticks from={100} to={260} step={10} inner={134} outer={158} width={2} opacity={0.75} />
        <Arc r={145} from={0} to={359.9} width={1.2} opacity={0.75} />
        <Arc r={134} from={100} to={250} width={0.8} opacity={0.6} />
        <Arc r={126} from={110} to={235} width={9} color="#3a93ab" opacity={0.35} dash="2 3" />
      </Layer>

      <Layer attach={layer('band')}>
        <Arc r={126} from={-48} to={100} width={27} color="#5cb8e0" opacity={0.55} />
        <Arc r={132} from={-30} to={62} width={13} color="#9fdcf5" opacity={0.6} />
        <Arc r={126} from={-48} to={100} width={27} color="#0b2530" opacity={0.7} dash="1.5 20" />
        <Arc r={141} from={-52} to={104} width={1.5} color="#c9f3ff" />
        <Arc r={112} from={-20} to={112} width={1} color="#c9f3ff" opacity={0.8} />
      </Layer>

      <Layer attach={layer('left')}>
        <Arc r={128} from={232} to={328} width={17} color="#a6e9f6" opacity={0.85} />
        <Arc r={140} from={225} to={318} width={2} color="#d7f8ff" />
        <Arc r={117} from={228} to={312} width={3} color="#58c2da" />
      </Layer>

      <Layer attach={layer('orange')}>
        <Arc r={106} from={238} to={308} width={2.5} color="#f2a62b" />
        <Arc r={98} from={238} to={262} width={2} color="#f2a62b" />
        <path d={`M ${polar(106, 238)} L ${polar(98, 238)} M ${polar(106, 262)} L ${polar(98, 262)}`} stroke="#f2a62b" strokeWidth="2" />
        <Ticks from={266} to={308} step={3} inner={108} outer={114} width={1.2} opacity={0.9} />
      </Layer>

      <Layer attach={layer('dots')}>
        {dots.map((angle) => {
          const [x, y] = polar(108, angle)
          return <circle key={angle} cx={x} cy={y} r="2.8" fill="#ffd84a" />
        })}
      </Layer>

      <Layer attach={layer('core')}>
        <Arc r={97} from={0} to={359.9} width={4} color="#7fe0f4" />
        <Arc r={102} from={40} to={215} width={7} color="#4cb7d6" opacity={0.8} />
        <Arc r={91} from={0} to={359.9} width={0.8} opacity={0.7} />
        <Ticks from={0} to={354} step={6} inner={85} outer={90} opacity={0.35} />
      </Layer>

      <text
        x={C}
        y={C + 8}
        textAnchor="middle"
        textLength="174"
        lengthAdjust="spacingAndGlyphs"
        fill="#fff"
        fontFamily="Eurostile, Michroma, 'Bank Gothic', 'Segoe UI', sans-serif"
        fontWeight="700"
        fontSize="25"
      >
        F.R.I.D.A.Y.
      </text>
    </svg>
    </div>
  )
}

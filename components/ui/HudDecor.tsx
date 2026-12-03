import { motion } from 'framer-motion'

/**
 * Film-style visor graphics behind the suit log: suit diagnostics on the left,
 * a targeting reticle on the right and a heading arc on top. Purely decorative.
 */

// Drawn in a 1600 x 900 frame that is scaled to cover the screen.
const RETICLE = { x: 1270, y: 470 }

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x1, y1] = polar(cx, cy, r, from)
  const [x2, y2] = polar(cx, cy, r, to)
  return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`
}

function Spin({ speed, children }: { speed: number; children: React.ReactNode }) {
  return (
    <motion.g
      style={{ originX: `${RETICLE.x}px`, originY: `${RETICLE.y}px` }}
      animate={{ rotate: speed > 0 ? 360 : -360 }}
      transition={{ duration: Math.abs(speed), repeat: Infinity, ease: 'linear' }}
    >
      {children}
    </motion.g>
  )
}

/** Radial bars like the film's right-hand readout, a few lit yellow-green. */
function RadialBars() {
  const bars = []
  for (let a = 20; a <= 160; a += 3.2) {
    const lit = Math.round(a) % 23 < 3
    const length = 14 + ((a * 7) % 22)
    const [x1, y1] = polar(RETICLE.x, RETICLE.y, 250, a)
    const [x2, y2] = polar(RETICLE.x, RETICLE.y, 250 + length, a)
    bars.push(<line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={lit ? '#d9f25a' : '#2f8fd8'} strokeWidth="5" />)
  }
  return <g opacity="0.85">{bars}</g>
}

function Reticle() {
  const { x, y } = RETICLE
  const ticks = []
  for (let a = 0; a < 360; a += 5) {
    const [x1, y1] = polar(x, y, 205, a)
    const [x2, y2] = polar(x, y, a % 30 ? 213 : 225, a)
    ticks.push(<line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />)
  }
  return (
    <g fill="none" stroke="#7fd8f0">
      <Spin speed={60}>
        <RadialBars />
      </Spin>
      <circle cx={x} cy={y} r="235" strokeWidth="1" opacity="0.5" />
      <Spin speed={-90}>
        <g strokeWidth="1.5" opacity="0.7">{ticks}</g>
      </Spin>
      <Spin speed={40}>
        <path d={arc(x, y, 180, 200, 330)} strokeWidth="10" stroke="#3aa0d8" opacity="0.6" />
        <path d={arc(x, y, 180, 20, 70)} strokeWidth="10" stroke="#3aa0d8" opacity="0.6" />
      </Spin>
      <circle cx={x} cy={y} r="150" strokeWidth="2" opacity="0.8" />
      <circle cx={x} cy={y} r="120" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />
      <Spin speed={-25}>
        <path d={arc(x, y, 95, 300, 60)} strokeWidth="4" />
        <path d={arc(x, y, 95, 120, 240)} strokeWidth="4" />
      </Spin>
      <circle cx={x} cy={y} r="55" fill="#02070b" strokeWidth="2" />
      <path d={`M ${x - 260} ${y}H${x - 160}M${x + 160} ${y}H${x + 260}M${x} ${y - 260}V${y - 160}M${x} ${y + 160}V${y + 260}`} strokeWidth="1.2" opacity="0.6" />
      {[45, 135, 225, 315].map((a) => {
        const [px, py] = polar(x, y, 130, a)
        return <path key={a} d={`M ${px - 10} ${py} L ${px} ${py - 14} L ${px + 10} ${py} Z`} fill="#d7f6ff" stroke="none" transform={`rotate(${a} ${px} ${py})`} />
      })}
    </g>
  )
}

/** Simple wireframe armour figure for the diagnostics panel. */
function SuitWireframe() {
  return (
    <g transform="translate(330 300)" fill="#3b9fd8" fillOpacity="0.35" stroke="#a6e6fa" strokeWidth="1.5">
      <ellipse cx="0" cy="0" rx="22" ry="27" />
      <path d="M-50 40 L50 40 L40 130 L-40 130 Z" />
      <circle cx="0" cy="75" r="11" fill="#e8fbff" fillOpacity="0.9" />
      <path d="M-55 42 L-80 60 L-92 150 L-75 152 L-62 75 Z" />
      <path d="M55 42 L80 60 L92 150 L75 152 L62 75 Z" />
      <path d="M-38 134 L-6 134 L-12 250 L-36 250 Z" />
      <path d="M38 134 L6 134 L12 250 L36 250 Z" />
    </g>
  )
}

function Gauges() {
  const gauges = [
    { label: 'WEAPONS', value: 0.72, color: '#7fd8f0' },
    { label: 'FLIGHT', value: 0.58, color: '#7fd8f0' },
    { label: 'CORE TEMP', value: 0.88, color: '#3aa0f0' },
    { label: 'R1 POWER', value: 0.64, color: '#f29b38' },
  ]
  return (
    <g fontFamily="monospace" fontSize="13" fill="#9fe2f7">
      {gauges.map((gauge, i) => {
        const x = 110 + i * 46
        const segments = 18
        return (
          <g key={gauge.label}>
            {Array.from({ length: segments }, (_, s) => (
              <motion.rect
                key={s}
                x={x}
                y={560 - s * 13}
                width="22"
                height="8"
                fill={s / segments < gauge.value ? gauge.color : '#163448'}
                animate={{ opacity: s / segments < gauge.value ? [0.6, 1, 0.6] : 0.5 }}
                transition={{ duration: 1.6, repeat: Infinity, delay: s * 0.05 + i * 0.2 }}
              />
            ))}
            <text transform={`translate(${x + 15} 588) rotate(-90)`} textAnchor="end">
              {gauge.label}
            </text>
            <text x={x + 11} y={318} textAnchor="middle" fontSize="12">
              {Math.round(gauge.value * 100)}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Diagnostics() {
  return (
    <g>
      <path
        d="M70 230 L470 160 L470 640 L70 700 Z"
        fill="#06202c"
        fillOpacity="0.55"
        stroke="#5fc4e8"
        strokeWidth="1.5"
      />
      <text x="96" y="262" transform="rotate(-10 96 262)" fill="#b8eefc" fontFamily="monospace" fontSize="22" letterSpacing="6">
        SUIT DIAGNOSTICS
      </text>
      <Gauges />
      <SuitWireframe />
      <motion.path
        d="M95 660 L130 660 L140 640 L150 680 L160 650 L170 660 L250 660 L260 625 L272 690 L284 660 L440 660"
        fill="none"
        stroke="#8fe3fb"
        strokeWidth="2"
        strokeDasharray="420"
        animate={{ strokeDashoffset: [420, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
      />
      <text x="95" y="690" fill="#9fe2f7" fontFamily="monospace" fontSize="12">
        EKG 72 BPM
      </text>
    </g>
  )
}

function HeadingArc() {
  const labels = []
  for (let a = -40; a <= 40; a += 10) {
    const [x, y] = polar(800, 1500, 1440, a)
    labels.push(
      <text key={a} x={x} y={y - 8} textAnchor="middle">
        {(a + 360) % 360}
      </text>,
    )
  }
  return (
    <g fill="#9fe2f7" fontFamily="monospace" fontSize="12" opacity="0.8">
      <path d={arc(800, 1500, 1440, -45, 45)} fill="none" stroke="#7fd8f0" strokeWidth="1.5" />
      {labels}
      <text x="800" y="36" textAnchor="middle" fontSize="20" letterSpacing="4" fill="#e3f9ff">
        6.45 KNOTS
      </text>
    </g>
  )
}

export default function HudDecor() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 hidden h-full w-full md:tall:block"
      aria-hidden
    >
      <HeadingArc />
      <Diagnostics />
      <Reticle />
    </svg>
  )
}

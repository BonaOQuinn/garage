import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { projects } from '../../data/portfolioData'
import { isBusy, useGarageStore, type GarageZone } from '../../store/useGarageStore'
import JarvisHud from './JarvisHud'
import { jarvisUtterance } from './voice'

type Topic = GarageZone | 'suit' | 'car' | 'school' | 'terminal'

const LINES: Record<Topic, string> = {
  entrance:
    "Welcome in. The armor wall on your left holds Bona's experience, the cars at the back are projects, and the frames on your right are education.",
  center: 'Use the arrow keys, or click the floor to walk. Suits to the left, cars ahead, frames to the right.',
  suits: "Each suit is one of Bona's roles. Click a suit to step inside and read its log.",
  education: 'San Diego State and Grossmont College. Click a frame for the degree details.',
  cars: 'Every car is a project. Click one to open the hood, then pick a part of the engine.',
  suit: "Suit systems online. Switch tabs for the overview, Bona's role, and the impact.",
  car: 'The engine block is the overview, the battery the motivation, the turbo the tech stack, and the ECU links to the code.',
  school: 'Academic records retrieved. Press Escape when you are done.',
  contact: "This is Bona's control desk. Click it to meet Bona or open a secure channel.",
  terminal: "Bona's file is open. Turn the cube for his story, his resume and his secure channels.",
}

const MUTE_KEY = 'jarvis-guide-muted'

/** Spoken after the "secure channels" line when the contact hologram opens; not shown on screen. */
const TIKTOK_PITCH =
  "Pro tip: follow Bona on TikTok. He breaks down computer science and the marketing behind every project he ships, so you get the build and the playbook before anyone else."

/** Corner F.R.I.D.A.Y. that points the way based on where the visitor is and what is open. */
export default function JarvisGuide() {
  const canMove = useGarageStore((s) => s.canMove)
  const topic = useGarageStore<Topic>((s) =>
    s.activeSuit ? 'suit' : s.activeCar ? 'car' : s.activeSchool ? 'school' : s.contactOpen ? 'terminal' : s.zone,
  )
  const quickView = useGarageStore((s) => s.quickView)
  const activeCar = useGarageStore((s) => s.activeCar)
  // The car panel sits top-left; on narrower screens move out of their way.
  const sidePanelOpen = useGarageStore((s) => !!s.activeCar)
  // On short screens (a phone held sideways) the card would cover any open panel.
  const panelOpen = useGarageStore(isBusy)
  const [shown, setShown] = useState<Topic>(topic)
  const [speaking, setSpeaking] = useState(false)
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1')
  const beat = useRef(0)
  const spoken = useRef(new Set<string>())

  // Wait a moment before switching, so walking along a boundary does not flicker.
  useEffect(() => {
    const timer = window.setTimeout(() => setShown(topic), 600)
    return () => window.clearTimeout(timer)
  }, [topic])

  // Say each line aloud the first time it comes up. Opening a car also names the
  // project and its domain, every time a different car is opened.
  useEffect(() => {
    if (!canMove || quickView || muted || !('speechSynthesis' in window)) return
    const project = shown === 'car' ? projects.find((p) => p.id === activeCar) : undefined
    const key = project ? `car:${project.id}` : shown
    if (spoken.current.has(key)) return
    const line = spoken.current.has(shown) ? '' : LINES[shown]
    spoken.current.add(shown)
    spoken.current.add(key)
    const text = project
      ? `${line} ${project.name}. ${project.domain}.`.trim()
      : shown === 'terminal'
        ? `${line} ${TIKTOK_PITCH}`
        : line
    const utterance = jarvisUtterance(text)
    utterance.onstart = () => setSpeaking(true)
    utterance.onboundary = () => {
      beat.current += 1
    }
    utterance.onend = utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }, [shown, activeCar, canMove, quickView, muted])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    localStorage.setItem(MUTE_KEY, next ? '1' : '0')
    if (next) {
      window.speechSynthesis?.cancel()
      setSpeaking(false)
    }
  }

  if (!canMove) return null
  return (
    <aside
      aria-live="polite"
      className={`absolute right-[max(1rem,env(safe-area-inset-right))] z-20 flex ${panelOpen ? 'short:hidden' : ''} ${sidePanelOpen ? 'top-4 max-lg:top-auto max-lg:bottom-4' : 'top-4'} w-[min(22rem,calc(100%-2rem))] pointer-coarse:w-[min(17rem,45%)] short:w-[min(15rem,38%)] short:gap-2 short:p-2 items-start gap-3 rounded-xl border border-cyan-400/50 bg-slate-950/80 p-3 font-mono text-cyan-50 shadow-[0_0_30px_rgba(34,211,238,0.2)] backdrop-blur-sm`}
    >
      <JarvisHud speaking={speaking} beat={beat} className="w-16 pointer-coarse:w-10 short:w-8" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-[10px] tracking-[0.4em] text-cyan-300">F.R.I.D.A.Y.</p>
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className="cursor-pointer rounded border border-cyan-400/40 px-1.5 text-[10px] uppercase hover:bg-cyan-400/20"
          >
            {muted ? 'Voice off' : 'Voice on'}
          </button>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={shown}
            className="mt-1 text-xs leading-relaxed pointer-coarse:text-[10px] short:leading-snug"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            {LINES[shown]}
          </motion.p>
        </AnimatePresence>
      </div>
    </aside>
  )
}

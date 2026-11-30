import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useGarageStore, type GarageZone } from '../../store/useGarageStore'
import JarvisHud from './JarvisHud'
import { jarvisUtterance } from './voice'

type Topic = GarageZone | 'suit' | 'car' | 'school'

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
}

const MUTE_KEY = 'jarvis-guide-muted'

/** Corner F.R.I.D.A.Y. that points the way based on where the visitor is and what is open. */
export default function JarvisGuide() {
  const canMove = useGarageStore((s) => s.canMove)
  const topic = useGarageStore<Topic>((s) =>
    s.activeSuit ? 'suit' : s.activeCar ? 'car' : s.activeSchool ? 'school' : s.zone,
  )
  const quickView = useGarageStore((s) => s.quickView)
  const [shown, setShown] = useState<Topic>(topic)
  const [speaking, setSpeaking] = useState(false)
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1')
  const beat = useRef(0)
  const spoken = useRef(new Set<Topic>())

  // Wait a moment before switching, so walking along a boundary does not flicker.
  useEffect(() => {
    const timer = window.setTimeout(() => setShown(topic), 600)
    return () => window.clearTimeout(timer)
  }, [topic])

  // Say each line aloud the first time it comes up.
  useEffect(() => {
    if (!canMove || quickView || muted || spoken.current.has(shown) || !('speechSynthesis' in window)) return
    spoken.current.add(shown)
    const utterance = jarvisUtterance(LINES[shown])
    utterance.onstart = () => setSpeaking(true)
    utterance.onboundary = () => {
      beat.current += 1
    }
    utterance.onend = utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }, [shown, canMove, quickView, muted])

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
      className="absolute top-4 right-4 z-20 flex w-[min(22rem,calc(100%-2rem))] items-start gap-3 rounded-xl border border-cyan-400/50 bg-slate-950/80 p-3 font-mono text-cyan-50 shadow-[0_0_30px_rgba(34,211,238,0.2)] backdrop-blur-sm"
    >
      <JarvisHud speaking={speaking} beat={beat} className="w-16" />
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
            className="mt-1 text-xs leading-relaxed"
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

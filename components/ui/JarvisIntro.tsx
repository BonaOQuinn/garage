import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useGarageStore } from '../../store/useGarageStore'
import JarvisHud, { HudBackdrop } from './JarvisHud'
import { enterFullscreen } from './fullscreen'
import { isTouchDevice } from './touchInput'
import { jarvisUtterance, whenVoicesReady } from './voice'

const GREETING = "Welcome to Bona's garage. Do you want to enter?"
// How long the HUD animates when the browser gives us no audio.
const SILENT_SPEECH_MS = 3500

/**
 * Speaks the greeting with the browser's Web Speech API. Browsers may refuse to
 * play audio before the visitor interacts with the page, so in that case the
 * HUD still animates and the first click or key press replays the voice.
 */
function useGreetingVoice() {
  const [speaking, setSpeaking] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const timers = useRef<number[]>([])
  const current = useRef<SpeechSynthesisUtterance | null>(null)
  const beat = useRef(0)
  const cancelWait = useRef<() => void>(() => {})

  const stop = useCallback(() => {
    cancelWait.current()
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    current.current = null
    window.speechSynthesis?.cancel()
  }, [])

  const say = useCallback(() => {
    const animateSilently = () => {
      setBlocked(true)
      setSpeaking(true)
      timers.current.push(window.setTimeout(() => setSpeaking(false), SILENT_SPEECH_MS))
    }
    const utterance = jarvisUtterance(GREETING)

    let settled = false
    const fail = () => {
      if (settled || current.current !== utterance) return
      settled = true
      window.speechSynthesis.cancel()
      animateSilently()
    }
    utterance.onstart = () => {
      if (current.current !== utterance) return
      settled = true
      setBlocked(false)
      setSpeaking(true)
    }
    utterance.onboundary = () => {
      beat.current += 1
    }
    utterance.onend = () => {
      if (current.current === utterance) setSpeaking(false)
    }
    utterance.onerror = () => {
      if (current.current !== utterance) return
      setSpeaking(false)
      fail()
    }

    current.current = utterance
    window.speechSynthesis.speak(utterance)
    // Some browsers drop blocked speech without firing any event.
    timers.current.push(window.setTimeout(fail, 1500))
  }, [])

  const speak = useCallback(() => {
    stop()
    const animateSilently = () => {
      setBlocked(true)
      setSpeaking(true)
      timers.current.push(window.setTimeout(() => setSpeaking(false), SILENT_SPEECH_MS))
    }
    if (!('speechSynthesis' in window)) return animateSilently()
    // Wait for the voice list, or the browser falls back to its default voice.
    cancelWait.current = whenVoicesReady(say)
  }, [stop, say])

  return { speaking, beat, blocked, speak, stop }
}

function IntroScreen() {
  const setMode = useGarageStore((s) => s.setMode)
  const setQuickView = useGarageStore((s) => s.setQuickView)
  const progress = useGarageStore((s) => s.loadProgress)
  const warm = useGarageStore((s) => s.warmProgress)
  const ready = useGarageStore((s) => s.sceneReady)
  const { speaking, beat, blocked, speak, stop } = useGreetingVoice()

  useEffect(() => {
    speak()
    return stop
  }, [speak, stop])

  useEffect(() => {
    if (!blocked) return
    const replay = (event: Event) => {
      // Clicking or pressing a button means "enter", not "say it again".
      if (event.target instanceof HTMLButtonElement) return
      speak()
    }
    window.addEventListener('pointerdown', replay, { once: true })
    window.addEventListener('keydown', replay, { once: true })
    return () => {
      window.removeEventListener('pointerdown', replay)
      window.removeEventListener('keydown', replay)
    }
  }, [blocked, speak])

  return (
    <motion.div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 short:gap-1 bg-black px-6 text-center font-mono text-cyan-100"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <HudBackdrop />
      <JarvisHud speaking={speaking} beat={beat} />
      <h1 className="relative max-w-xl text-xl short:text-sm">{GREETING}</h1>
      <button
        type="button"
        onClick={() => {
          stop()
          // On phones and tablets that allow it, the same tap goes full screen.
          if (isTouchDevice) void enterFullscreen()
          setMode('EXPLORE')
        }}
        className="relative cursor-pointer rounded-full border border-cyan-400 px-10 py-3 short:py-1 tracking-widest uppercase transition hover:bg-cyan-400 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
      >
        Yes
      </button>
      <p className="relative text-[11px] tracking-widest text-cyan-400/70 uppercase" aria-live="polite">
        {ready
          ? 'Garage online'
          : progress < 1
            ? `Powering up the garage: ${Math.round(progress * 100)}%`
            : `Calibrating systems: ${Math.round(warm * 100)}%`}
      </p>
      <button
        type="button"
        onClick={() => {
          stop()
          setQuickView(true)
        }}
        className="relative cursor-pointer text-xs text-cyan-300/80 underline underline-offset-4 hover:text-white"
      >
        Short on time? Open the quick view
      </button>
      <p className="relative h-4 text-xs text-cyan-400/60">{blocked ? 'Click anywhere to hear F.R.I.D.A.Y.' : ''}</p>
    </motion.div>
  )
}

export default function JarvisIntro() {
  const mode = useGarageStore((s) => s.mode)
  return <AnimatePresence>{mode === 'INTRO' && <IntroScreen />}</AnimatePresence>
}

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { about, contact, quote, resume } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'
import { DESK_FACES, faceAt, type DeskFace } from './deskFaces'
import { isTouchDevice } from './touchInput'

/** Your photos, two seconds each, like the cube's About side. */
function PhotoCycle() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % about.photos.length), 2000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded border border-cyan-300/70 short:w-24">
      {about.photos.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? "Bona O'Quinn" : ''}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </div>
  )
}

const button =
  'inline-flex cursor-pointer items-center justify-between gap-3 rounded border border-cyan-300/70 bg-cyan-950/40 px-4 py-2 text-sm uppercase hover:bg-cyan-300 hover:text-black'

function Content({ face }: { face: DeskFace }) {
  if (face === 'About')
    return (
      <div className="flex gap-4">
        <PhotoCycle />
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">{about.name}</h2>
          <p className="text-sm text-cyan-300">{about.tagline}</p>
          {about.paragraphs.map((p) => (
            <p key={p} className="mt-2 text-sm leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </div>
    )
  if (face === 'Resume')
    return (
      <div className="flex gap-4">
        <img src={resume.preview} alt="First page of Bona's resume" className="w-24 shrink-0 self-start rounded border border-cyan-300/70 short:w-20" />
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">Bona O&apos;Quinn</h2>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
            {resume.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={resume.pdf} target="_blank" rel="noreferrer" className={button}>
              Open resume <span aria-hidden>↗</span>
            </a>
            <a href={resume.pdf} download="Bona_OQuinn_Resume.pdf" className={button}>
              Download <span aria-hidden>↓</span>
            </a>
          </div>
        </div>
      </div>
    )
  if (face === 'Contact')
    return (
      <div>
        <h2 className="text-lg font-bold text-white">Get in touch with Bona</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-3">
          {contact.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className={`${button} w-full`}>
                {link.label}
                <span className="text-xs normal-case opacity-80">{link.handle} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  return (
    <p className="py-4 text-center font-mono text-2xl leading-snug font-bold text-cyan-100 [text-shadow:0_0_14px_rgba(103,232,249,0.8)] short:text-xl">
      {quote.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </p>
  )
}

/**
 * On phones the cube's text is too small to read, so the side it shows also
 * appears here as a full-size panel. Swipe or use the arrows to turn; the 3D cube
 * turns along with it behind the panel.
 */
export default function DeskPanelMobile() {
  const open = useGarageStore((s) => s.contactOpen)
  const face = useGarageStore((s) => s.deskFace)
  const setFace = useGarageStore((s) => s.setDeskFace)
  const viewContact = useGarageStore((s) => s.viewContact)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  if (!isTouchDevice) return null
  const current = faceAt(face)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/35 p-3 font-mono text-cyan-50 short:p-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.9 } }}
          exit={{ opacity: 0 }}
        >
          <section
            role="dialog"
            aria-label={`${current}, Bona's control desk`}
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col rounded-xl border border-cyan-300/70 bg-[#041a26]/92 shadow-[0_0_40px_rgba(56,189,248,0.3)] backdrop-blur-sm short:max-h-[calc(100dvh-1rem)]"
            onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
            onPointerUp={(e) => {
              const start = swipe.current
              swipe.current = null
              if (!start) return
              const dx = e.clientX - start.x
              // A clear sideways swipe turns the cube; vertical drags scroll the text.
              if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.5) setFace((f) => f + (dx < 0 ? 1 : -1))
            }}
          >
            <header className="flex items-center justify-between gap-3 border-b border-cyan-400/40 px-4 py-2">
              <p className="text-xs tracking-[0.4em] text-cyan-300">CONTROL DESK // {current.toUpperCase()}</p>
              <div className="flex items-center gap-3">
                <span className="flex gap-1.5" aria-hidden>
                  {DESK_FACES.map((name) => (
                    <span key={name} className={`h-1.5 w-1.5 rounded-full ${name === current ? 'bg-cyan-300' : 'bg-cyan-300/30'}`} />
                  ))}
                </span>
                <button
                  type="button"
                  onClick={() => viewContact(false)}
                  aria-label="Log off"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-cyan-300/70 text-lg leading-none hover:bg-cyan-300 hover:text-black"
                >
                  ✕
                </button>
              </div>
            </header>

            <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-4 py-3">
              <Content face={current} />
            </div>

            <footer className="flex items-center justify-between gap-2 border-t border-cyan-400/40 px-3 py-2">
              <button type="button" onClick={() => setFace((f) => f - 1)} aria-label={`Previous: ${faceAt(face - 1)}`} className={`${button} px-3`}>
                ◀ {faceAt(face - 1)}
              </button>
              <p className="text-[10px] text-cyan-300/70">Swipe to turn</p>
              <button type="button" onClick={() => setFace((f) => f + 1)} aria-label={`Next: ${faceAt(face + 1)}`} className={`${button} px-3`}>
                {faceAt(face + 1)} ▶
              </button>
            </footer>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

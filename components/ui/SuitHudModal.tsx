import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { experience, type Experience } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'
import HudDecor from './HudDecor'

const TABS = ['Overview', 'My Role', 'Impact & Stack'] as const
type Tab = (typeof TABS)[number]

// Gives the camera time to reach the visor before the HUD boots.
const BOOT_DELAY_S = 1.1

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-cyan-300" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  )
}

function Hud({ job, onClose }: { job: Experience; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('Overview')

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="suit-company"
      className="absolute inset-0 z-10 flex items-center justify-center p-4 font-mono text-cyan-50 short:p-2"
      style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(4,24,36,0.82) 20%, rgba(0,4,8,0.97) 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: BOOT_DELAY_S, duration: 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <HudDecor />
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(120,220,255,0.04)_0px,rgba(120,220,255,0.04)_1px,transparent_1px,transparent_4px)]" aria-hidden />

      <motion.section
        className="relative flex max-h-[min(80vh,calc(100dvh-2rem))] w-full max-w-xl flex-col border short:max-h-[calc(100dvh-1rem)] border-cyan-300/70 bg-[#041a26]/85 shadow-[0_0_50px_rgba(56,189,248,0.3)] backdrop-blur-sm [clip-path:polygon(24px_0,100%_0,100%_calc(100%-24px),calc(100%-24px)_100%,0_100%,0_24px)]"
        initial={{ scaleY: 0.05 }}
        animate={{ scaleY: 1, transition: { delay: BOOT_DELAY_S + 0.1, duration: 0.35 } }}
      >
        {/* Always-visible way out, sized for a thumb. */}
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Exit suit"
          className="absolute top-2 right-2 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-cyan-300/70 text-lg leading-none hover:bg-cyan-300 hover:text-black"
        >
          ✕
        </button>
        <header className="border-b border-cyan-400/40 p-5 pr-14 short:p-3 short:pr-12">
          <p className="text-xs tracking-[0.4em] text-cyan-300 short:text-[10px]">SUIT LOG // {job.dates.toUpperCase()}</p>
          <h2 id="suit-company" className="mt-1 text-2xl short:mt-0 short:text-lg">
            {job.company}
          </h2>
          <p className="text-cyan-300 short:text-sm">{job.title}</p>
        </header>

        <div role="tablist" className="flex flex-wrap gap-2 px-5 pt-4 short:px-3 short:pt-2">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={`cursor-pointer border px-4 py-1.5 text-sm uppercase transition short:px-3 short:py-1 short:text-xs ${
                tab === name ? 'border-cyan-300 bg-cyan-300 text-black' : 'border-cyan-400/50 hover:bg-cyan-400/20'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed tall:min-h-48 short:p-3 short:text-xs">
          {tab === 'Overview' && <p>{job.overview}</p>}
          {tab === 'My Role' && <Bullets items={job.role} />}
          {tab === 'Impact & Stack' && (
            <>
              <Bullets items={job.impact} />
              <ul className="mt-5 flex flex-wrap gap-2">
                {job.stack.map((item) => (
                  <li key={item} className="rounded-full border border-cyan-300/60 px-3 py-1 text-xs">
                    {item}
                  </li>
                ))}
              </ul>
              {job.links && (
                <p className="mt-4 flex flex-wrap gap-3">
                  {job.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-cyan-300 px-4 py-1 text-xs uppercase hover:bg-cyan-300 hover:text-black"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </p>
              )}
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-cyan-400/40 p-4 short:hidden">
          <div className="rounded-sm bg-cyan-300/15 px-3 py-1 text-left">
            <p className="text-lg leading-none tracking-[0.3em] text-cyan-200/80">ONLINE</p>
            <p className="text-[10px] tracking-[0.3em] text-cyan-100">SYSTEM ONLINE</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-cyan-300 px-6 py-1.5 text-sm uppercase hover:bg-cyan-300 hover:text-black"
          >
            Exit suit
          </button>
        </footer>
      </motion.section>
    </motion.div>
  )
}

export default function SuitHudModal() {
  const activeSuit = useGarageStore((s) => s.activeSuit)
  const viewSuit = useGarageStore((s) => s.viewSuit)
  const job = experience.find((entry) => entry.id === activeSuit)

  return <AnimatePresence>{job && <Hud key={job.id} job={job} onClose={() => viewSuit(null)} />}</AnimatePresence>
}

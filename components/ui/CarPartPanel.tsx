import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { enginePartInfo, projects, type EnginePart, type Project } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

function PartContent({ project, part }: { project: Project; part: EnginePart }) {
  if (part === 'block') {
    return (
      <ul className="space-y-3">
        {project.overview.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-cyan-300" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    )
  }
  if (part === 'battery') {
    return <p className={project.motivation ? '' : 'text-cyan-300/70'}>{project.motivation || 'Motivation coming soon.'}</p>
  }
  if (part === 'turbo') {
    return (
      <ul className="flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <li key={item} className="rounded-full border border-cyan-300/60 px-3 py-1 text-xs">
            {item}
          </li>
        ))}
      </ul>
    )
  }
  if (project.links.length === 0) return <p className="text-cyan-300/70">No public demo or repository for this one.</p>
  return (
    <div className="flex flex-wrap gap-3">
      {project.links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-cyan-300 px-5 py-1.5 uppercase hover:bg-cyan-300 hover:text-black"
        >
          {link.label} ↗
        </a>
      ))}
    </div>
  )
}

/** Engine readout for the car being inspected. Parts can be picked here or on the engine itself. */
export default function CarPartPanel() {
  const activeCar = useGarageStore((s) => s.activeCar)
  const activePart = useGarageStore((s) => s.activePart)
  const viewCar = useGarageStore((s) => s.viewCar)
  const viewPart = useGarageStore((s) => s.viewPart)
  const project = projects.find((p) => p.id === activeCar)

  useEffect(() => {
    if (!activeCar) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && viewCar(null)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [activeCar, viewCar])

  return (
    <AnimatePresence>
      {project && (
        <motion.section
          key={project.id}
          role="dialog"
          aria-labelledby="project-name"
          className="absolute top-4 left-4 z-10 flex max-h-[calc(100%-2rem)] w-[min(26rem,calc(100%-2rem))] flex-col border border-cyan-300/70 bg-[#041a26]/90 font-mono text-cyan-50 shadow-[0_0_40px_rgba(56,189,248,0.25)] backdrop-blur-sm"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0, transition: { delay: 0.9 } }}
          exit={{ opacity: 0, x: -30 }}
        >
          <header className="border-b border-cyan-400/40 p-4 short:p-2">
            <p className="text-xs tracking-[0.4em] text-cyan-300">PROJECT // ENGINE BAY</p>
            <h2 id="project-name" className="mt-1 text-xl short:mt-0 short:text-base">
              {project.name}
            </h2>
            <p className="text-sm text-cyan-300">{project.tagline}</p>
          </header>

          <div role="tablist" className="grid grid-cols-2 gap-2 px-4 pt-4">
            {enginePartInfo.map(({ id, label, meaning }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activePart === id}
                onClick={() => viewPart(id)}
                className={`cursor-pointer border px-2 py-1.5 text-left text-xs uppercase transition ${
                  activePart === id ? 'border-cyan-300 bg-cyan-300 text-black' : 'border-cyan-400/50 hover:bg-cyan-400/20'
                }`}
              >
                {label}
                <span className="block text-[10px] opacity-70">{meaning}</span>
              </button>
            ))}
          </div>

          <div role="tabpanel" className="min-h-0 touch-pan-y overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed tall:min-h-32 short:p-2 short:text-xs">
            {activePart && <PartContent project={project} part={activePart} />}
          </div>

          <footer className="flex items-center justify-between border-t border-cyan-400/40 p-3">
            <p className="text-[11px] text-cyan-300/70">Click the glowing parts on the engine</p>
            <button
              type="button"
              autoFocus
              onClick={() => viewCar(null)}
              className="cursor-pointer rounded-full border border-cyan-300 px-5 py-1 text-xs uppercase hover:bg-cyan-300 hover:text-black"
            >
              Close hood
            </button>
          </footer>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

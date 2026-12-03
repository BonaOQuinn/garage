import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { education } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

export default function EducationModal() {
  const activeSchool = useGarageStore((s) => s.activeSchool)
  const viewSchool = useGarageStore((s) => s.viewSchool)
  const school = education.find((s) => s.id === activeSchool)

  useEffect(() => {
    if (!activeSchool) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && viewSchool(null)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [activeSchool, viewSchool])

  return (
    <AnimatePresence>
      {school && (
        <motion.section
          key={school.id}
          role="dialog"
          aria-labelledby="school-name"
          className="absolute inset-x-4 bottom-4 z-10 mx-auto max-h-[45dvh] touch-pan-y overscroll-contain max-w-xl overflow-y-auto rounded-xl border border-cyan-400/60 bg-slate-950/90 p-5 font-mono text-cyan-100"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
          exit={{ opacity: 0, y: 30 }}
        >
          <p className="text-xs tracking-[0.4em] text-cyan-400">EDUCATION</p>
          <h2 id="school-name" className="mt-1 text-xl">
            {school.name}
          </h2>
          {school.degree && <p className="mt-2">{school.degree}</p>}
          {school.dates && <p className="text-sm text-cyan-300/70">{school.dates}</p>}
          {school.highlights.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-sm">
              {school.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {!school.degree && !school.dates && school.highlights.length === 0 && (
            <p className="mt-2 text-sm text-cyan-300/70">Details coming soon.</p>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => viewSchool(null)}
            className="mt-4 cursor-pointer rounded-full border border-cyan-400 px-6 py-1.5 text-sm uppercase hover:bg-cyan-400 hover:text-black"
          >
            Close
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

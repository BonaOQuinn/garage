import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { contact } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

/** The workstation's screen: Bona's channels, opened by clicking the desk. */
export default function ContactPanel() {
  const open = useGarageStore((s) => s.contactOpen)
  const viewContact = useGarageStore((s) => s.viewContact)

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && viewContact(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open, viewContact])

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="dialog"
          aria-labelledby="contact-title"
          className="absolute top-4 left-4 z-10 w-[min(24rem,calc(100%-2rem))] border border-cyan-300/70 bg-[#041a26]/90 p-5 font-mono text-cyan-50 shadow-[0_0_40px_rgba(56,189,248,0.25)] backdrop-blur-sm"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0, transition: { delay: 0.8 } }}
          exit={{ opacity: 0, x: -30 }}
        >
          <p className="text-xs tracking-[0.4em] text-cyan-300">WORKSTATION // SECURE CHANNELS</p>
          <h2 id="contact-title" className="mt-1 text-xl">
            Get in touch with Bona
          </h2>
          <ul className="mt-4 space-y-2">
            {contact.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between border border-cyan-400/50 px-4 py-2.5 transition hover:bg-cyan-300 hover:text-black"
                >
                  <span className="uppercase">{link.label}</span>
                  <span className="text-xs opacity-80">{link.handle} ↗</span>
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            autoFocus
            onClick={() => viewContact(false)}
            className="mt-5 cursor-pointer rounded-full border border-cyan-300 px-5 py-1 text-xs uppercase hover:bg-cyan-300 hover:text-black"
          >
            Log off
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

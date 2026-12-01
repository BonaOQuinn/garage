import { about, contact, quote, resume } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

/**
 * The desk's about and contact cube is drawn in 3D, which keyboards and screen readers cannot
 * reach. This offers the same links as real page links, visible only when focused.
 */
export default function ContactLinksA11y() {
  const open = useGarageStore((s) => s.contactOpen)
  const viewContact = useGarageStore((s) => s.viewContact)
  if (!open) return null
  const focusable =
    'sr-only focus-visible:not-sr-only focus-visible:rounded focus-visible:border focus-visible:border-cyan-300 focus-visible:bg-slate-950 focus-visible:px-3 focus-visible:py-1 focus-visible:text-cyan-100'
  return (
    <nav aria-label="About and contact" className="absolute bottom-4 left-4 z-20 flex flex-col gap-2 font-mono text-sm">
      <div className="sr-only">
        <h2>{about.name}</h2>
        <p>{about.tagline}</p>
        {about.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p>{quote.join(' ')}</p>
      </div>
      <a href={resume.pdf} target="_blank" rel="noreferrer" className={focusable}>
        Resume (PDF)
      </a>
      {contact.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className={focusable}>
          {link.label}: {link.handle}
        </a>
      ))}
      <button type="button" onClick={() => viewContact(false)} className={focusable}>
        Log off
      </button>
    </nav>
  )
}

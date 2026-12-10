import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { about, contact, credits, education, experience, projects, quote, resume } from '../../data/portfolioData'
import { useGarageStore } from '../../store/useGarageStore'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2 id={id} className="border-b border-cyan-400/40 pb-2 text-xs tracking-[0.4em] text-cyan-300">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

function Card({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <article className="rounded-lg border border-cyan-400/30 bg-cyan-950/30 p-4">
      <h3 className="text-lg text-white">{title}</h3>
      <p className="text-sm text-cyan-300">{meta}</p>
      <div className="mt-3 text-sm leading-relaxed text-cyan-50/90">{children}</div>
    </article>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-cyan-300/50 px-2.5 py-0.5 text-xs">
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Plain, scrollable version of everything in the garage, for phones and slower computers. */
export default function QuickView() {
  const open = useGarageStore((s) => s.quickView)
  const setQuickView = useGarageStore((s) => s.setQuickView)

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setQuickView(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open, setQuickView])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick view"
          className="absolute inset-0 z-40 overflow-y-auto bg-[#020b10]/97 font-mono text-cyan-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="mx-auto max-w-3xl px-5 py-8">
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.4em] text-cyan-300">QUICK VIEW</p>
                <h1 className="mt-1 text-2xl text-white">Bona&apos;s Garage</h1>
                <p className="mt-1 text-sm text-cyan-300/80">Everything from the garage on one page.</p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setQuickView(false)}
                className="shrink-0 cursor-pointer rounded-full border border-cyan-300 px-5 py-1.5 text-xs uppercase hover:bg-cyan-300 hover:text-black"
              >
                Back to the garage
              </button>
            </header>

            <nav aria-label="Sections" className="mt-6 flex flex-wrap gap-2 text-xs uppercase">
              {['About', 'Experience', 'Projects', 'Education', 'Contact'].map((name) => (
                <a key={name} href={`#qv-${name.toLowerCase()}`} className="rounded border border-cyan-400/40 px-3 py-1 hover:bg-cyan-400/20">
                  {name}
                </a>
              ))}
            </nav>

            <Section id="qv-about" title="ABOUT">
              <article className="flex flex-col gap-4 rounded-lg border border-cyan-400/30 bg-cyan-950/30 p-4 sm:flex-row">
                <img src={about.photos[0]} alt="Bona O'Quinn" className="aspect-[3/4] w-full rounded object-cover sm:w-40" />
                <div>
                  <h3 className="text-lg text-white">{about.name}</h3>
                  <p className="text-sm text-cyan-300">{about.tagline}</p>
                  {about.paragraphs.map((p) => (
                    <p key={p} className="mt-3 text-sm leading-relaxed text-cyan-50/90">
                      {p}
                    </p>
                  ))}
                  <p className="mt-3 font-bold text-cyan-200">{quote.join(' ')}</p>
                  <a
                    href={resume.pdf}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block rounded-full border border-cyan-300 px-4 py-1.5 text-sm hover:bg-cyan-300 hover:text-black"
                  >
                    Resume (PDF) ↗
                  </a>
                </div>
              </article>
            </Section>

            <Section id="qv-experience" title="EXPERIENCE">
              {experience.map((job) => (
                <Card key={job.id} title={job.company} meta={`${job.title} · ${job.dates}`}>
                  <p>{job.overview}</p>
                  <div className="mt-3">
                    <Bullets items={[...job.role, ...job.impact]} />
                  </div>
                  <Tags items={job.stack} />
                  {job.links && (
                    <p className="mt-3 flex flex-wrap gap-3">
                      {job.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline hover:text-white">
                          {link.label} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </Card>
              ))}
            </Section>

            <Section id="qv-projects" title="PROJECTS">
              {projects.map((project) => (
                <Card key={project.id} title={project.name} meta={project.tagline}>
                  <Bullets items={project.overview} />
                  {project.motivation && <p className="mt-3 text-cyan-200">Why: {project.motivation}</p>}
                  <Tags items={project.stack} />
                  {project.links.length > 0 && (
                    <p className="mt-3 flex gap-3">
                      {project.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline hover:text-white">
                          {link.label} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </Card>
              ))}
            </Section>

            <Section id="qv-education" title="EDUCATION">
              {education.map((school) => (
                <Card key={school.id} title={school.name} meta={[school.degree, school.dates].filter(Boolean).join(' · ')}>
                  {school.highlights.length > 0 && <Bullets items={school.highlights} />}
                </Card>
              ))}
            </Section>

            <Section id="qv-contact" title="CONTACT">
              <ul className="flex flex-wrap gap-3">
                {contact.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noreferrer" className="inline-block rounded-full border border-cyan-300 px-4 py-1.5 text-sm hover:bg-cyan-300 hover:text-black">
                      {link.label} · {link.handle} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </Section>

            <footer className="mt-12 border-t border-cyan-400/30 pt-4 text-[11px] leading-relaxed text-cyan-300/70">
              <p>3D models, compressed and resized for the web:</p>
              <ul className="mt-1">
                {credits.map((credit) => (
                  <li key={credit.url}>
                    <a href={credit.url} target="_blank" rel="noreferrer" className="underline hover:text-white">
                      {credit.title}
                    </a>{' '}
                    by {credit.author}, {credit.license}
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

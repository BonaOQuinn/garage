import { AnimatePresence, motion } from 'framer-motion'
import { useGarageStore } from '../../store/useGarageStore'

/** Shown if the visitor enters before the garage has finished preparing. */
export default function CalibratingNotice() {
  const waiting = useGarageStore((s) => s.mode !== 'INTRO' && !s.sceneReady)
  const progress = useGarageStore((s) => (s.loadProgress < 1 ? s.loadProgress * 0.5 : 0.5 + s.warmProgress * 0.5))
  return (
    <AnimatePresence>
      {waiting && (
        <motion.div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black font-mono text-cyan-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.8 } }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          role="status"
        >
          <p className="text-xs tracking-[0.4em] text-cyan-300">F.R.I.D.A.Y.</p>
          <p>Calibrating garage systems…</p>
          <div className="h-1 w-56 overflow-hidden rounded-full bg-cyan-950">
            <div className="h-full bg-cyan-300 transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

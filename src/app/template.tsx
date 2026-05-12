'use client'

/*
  template.tsx — re-mounts on every route change (layout.tsx persists).

  Strategy: crimson cover, not fade-in.

  Previous approach (fade-in):
    Page content starts at opacity 0, fades to 1 in 180ms.
    Problem: body background (cream/white) shows through during those 180ms → white flash.

  New approach (cover):
    A full-viewport crimson cover is rendered immediately (opacity 1).
    useEffect fires after the first paint → setReady(true) → AnimatePresence
    runs the exit animation (fade to opacity 0, 280ms).
    The new page content was already rendered underneath the cover the whole time.
    When the cover fades away, the page content is revealed — no white flash.

  Reuses existing globals.css loading animations:
    .loading-pulse  — ΣΧ text pulse (1.35s ease-in-out infinite)
  Matches LoadingScreen.tsx visuals exactly.
*/

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export default function Template({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Instant scroll reset while cover is still fully opaque
    window.scrollTo(0, 0)
    // Brief hold before fading — gives the branded screen a moment to register
    const t = setTimeout(() => setReady(true), 220)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {/* Page content rendered immediately underneath the cover */}
      {children}

      {/* Branded crimson cover — visible on mount, fades out after first paint */}
      <AnimatePresence>
        {!ready && (
          <motion.div
            key="route-cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed inset-0 z-[9998] bg-crimson flex flex-col"
            aria-hidden="true"
          >
            {/* ── Center: ΣΧ circle — matches LoadingScreen exactly ── */}
            <div className="flex-1 flex items-center justify-center">
              <div
                className="flex items-center justify-center rounded-full border border-gold-light/50"
                style={{ width: 180, height: 180 }}
              >
                <span
                  className="loading-pulse font-serif text-gold-light font-bold select-none"
                  style={{ fontSize: '3.8rem', letterSpacing: '0.04em' }}
                >
                  ΣΧ
                </span>
              </div>
            </div>

            <p className="absolute bottom-[calc(2.5rem+env(safe-area-inset-bottom))] inset-x-0 px-5 text-center font-inter text-gold-light/50 text-[10px] tracking-[0.22em] sm:tracking-[0.35em] uppercase leading-relaxed">
              Texas A&amp;M &nbsp;·&nbsp; Eta Upsilon Chapter
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

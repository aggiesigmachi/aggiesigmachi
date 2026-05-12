'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const MIN_MS = 1600
const MAX_MS = 3600
const EXIT_EASE = [0.76, 0, 0.24, 1] as [number, number, number, number]

export default function LoadingScreen({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true)
  const startRef = useRef(Date.now())
  const shouldReduce = useReducedMotion() ?? false

  useEffect(() => {
    let cancelled = false
    let minTimer: ReturnType<typeof setTimeout> | null = null
    let maxTimer: ReturnType<typeof setTimeout> | null = null

    const hide = () => {
      if (cancelled) return
      const elapsed   = Date.now() - startRef.current
      const remaining = Math.max(0, MIN_MS - elapsed)
      if (minTimer) clearTimeout(minTimer)
      minTimer = setTimeout(() => { if (!cancelled) setVisible(false) }, remaining)
    }

    // Hard 5 s fallback for slow mobile connections
    maxTimer = setTimeout(() => {
      if (!cancelled) setVisible(false)
    }, MAX_MS)

    if (document.readyState === 'complete') {
      hide()
    } else {
      window.addEventListener('load', hide, { once: true })
    }

    return () => {
      cancelled = true
      if (minTimer) clearTimeout(minTimer)
      if (maxTimer) clearTimeout(maxTimer)
      window.removeEventListener('load', hide)
    }
  }, [])

  return (
    <>
      <AnimatePresence initial={false}>
        {visible && (
          <motion.div
            key="loading-screen"
            className="fixed inset-0 z-[9999] bg-crimson overflow-hidden"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: {
                duration: shouldReduce ? 0.18 : 0.34,
                ease: EXIT_EASE,
                delay: shouldReduce ? 0 : 0.1,
              },
            }}
            style={{
              willChange: 'opacity',
              backfaceVisibility: 'hidden',
            }}
          >
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(233,193,118,0.12),transparent_34%),linear-gradient(180deg,#570000_0%,#3b0000_100%)]"
              initial={{ opacity: 1 }}
              exit={{
                opacity: shouldReduce ? 0 : 0.72,
                transition: { duration: shouldReduce ? 0.18 : 0.28, ease: 'easeOut' },
              }}
            />

            {/* ── Center: isolated cinematic zoom layer ── */}
            <div className="relative z-10 min-h-screen min-h-[100svh] min-h-dvh flex items-center justify-center">
              <motion.div
                className="loader-mark transform-gpu will-change-transform"
                initial={{ scale: 1, opacity: 1 }}
                exit={{
                  scale: shouldReduce ? 1.08 : 7.8,
                  opacity: shouldReduce ? 0 : 0,
                  filter: shouldReduce ? 'blur(0px)' : 'blur(1.5px)',
                  transition: {
                    scale: {
                      duration: shouldReduce ? 0.18 : 0.58,
                      ease: EXIT_EASE,
                    },
                    opacity: {
                      duration: shouldReduce ? 0.18 : 0.3,
                      ease: 'easeOut',
                      delay: shouldReduce ? 0 : 0.2,
                    },
                    filter: {
                      duration: shouldReduce ? 0.18 : 0.4,
                      ease: 'easeOut',
                    },
                  },
                }}
              >
                <div
                  className="loading-ring absolute rounded-full border border-gold-light/20"
                  style={{ width: 'clamp(12rem, 45vw, 14rem)', height: 'clamp(12rem, 45vw, 14rem)' }}
                  aria-hidden="true"
                />

                {/* Circle */}
                <div
                  className="relative flex items-center justify-center rounded-full border border-gold-light/55 bg-crimson/20 shadow-[0_0_80px_rgba(233,193,118,0.14)]"
                  style={{ width: 'clamp(9.75rem, 36vw, 11.25rem)', height: 'clamp(9.75rem, 36vw, 11.25rem)' }}
                >
                  <span
                    className="loading-pulse font-serif text-gold-light font-bold select-none"
                    style={{ fontSize: 'clamp(3.25rem, 12vw, 3.8rem)', letterSpacing: '0.04em' }}
                  >
                    ΣΧ
                  </span>
                </div>
              </motion.div>
            </div>

            <motion.p
              className="absolute bottom-[calc(2.5rem+env(safe-area-inset-bottom))] inset-x-0 px-5 text-center font-inter text-gold-light/50 text-[10px] tracking-[0.22em] sm:tracking-[0.35em] uppercase leading-relaxed"
              exit={{
                opacity: 0,
                y: shouldReduce ? 0 : 8,
                transition: { duration: shouldReduce ? 0.12 : 0.18, ease: 'easeOut' },
              }}
            >
              Texas A&amp;M &nbsp;·&nbsp; Eta Upsilon Chapter
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </>
  )
}

'use client'

/*
  BrotherInternships — infinite-scroll carousel with arrow navigation.

  Auto-scroll + manual navigation coexist without pausing:
  - `autoX` is driven solely by useAnimationFrame (always running).
  - `navX` is driven solely by arrow clicks via animate() spring.
  - The motion.div uses `x = autoX + navX` via useTransform.
  - The two values never conflict because they write to separate MotionValues.
  - After each spring completes, navX is merged back into autoX (invisible
    teleport because content repeats) so navX stays near zero and doesn't drift.
*/

import { useRef } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  useAnimationFrame,
  useReducedMotion,
  animate,
} from 'framer-motion'
import Image from 'next/image'

const EASE     = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]
const ITEM_W   = 168   // w-36 (144px) + mx-3×2 (24px)
const NAV_STEP = ITEM_W * 1  // 1 card per arrow click

interface Company {
  name:   string
  src:    string
  scale?: 'sm' | 'md' | 'lg'
}

const ROW_ONE: Company[] = [
  { name: 'J.P. Morgan',   src: '/images/logos/jpmorgan.svg'     },
  { name: 'Barclays',      src: '/images/logos/barclays.png',    scale: 'lg' },
  { name: 'IBM',           src: '/images/logos/ibm.png'          },
  { name: 'Wells Fargo',   src: '/images/logos/wellsfargo.png'   },
  { name: 'Boeing',        src: '/images/logos/boeing.png'       },
  { name: 'PNC',           src: '/images/logos/pnc.png',         scale: 'lg' },
  { name: 'EOG Resources', src: '/images/logos/eog.png'          },
  { name: 'Cheniere',      src: '/images/logos/cheniere.png'     },
  { name: 'CITGO',         src: '/images/logos/citgo.png'        },
  { name: 'Raymond James', src: '/images/logos/raymondjames.png' },
]

const ROW_TWO: Company[] = [
  { name: 'Newmark',            src: '/images/logos/newmark.png'            },
  { name: 'PlainsCapital Bank', src: '/images/logos/plainscapital.png'      },
  { name: 'McKinstry',          src: '/images/logos/mckinstry.png'          },
  { name: 'Fortress',           src: '/images/logos/fortress.png'           },
  { name: 'Gunvor',             src: '/images/logos/gunvor.png'             },
  { name: 'Priority Power',     src: '/images/logos/prioritypower.png'      },
  { name: 'Westlake Securities',src: '/images/logos/westlakesecurities.png' },
  { name: 'LeasePoint',         src: '/images/logos/leasepoint.png'         },
  { name: 'WGA',                src: '/images/logos/wga.png'                },
  { name: 'Pogue',              src: '/images/logos/pogue.png'              },
]

const MAX_H: Record<NonNullable<Company['scale']>, string> = {
  sm: 'max-h-6',
  md: 'max-h-9',
  lg: 'max-h-12',
}

function LogoCard({ company }: { company: Company }) {
  const heightClass = MAX_H[company.scale ?? 'md']
  return (
    <div className="mx-3 flex items-center justify-center bg-white border border-outline-subtle rounded-[4px] px-5 h-16 w-36 shrink-0 shadow-[0_2px_8px_rgba(87,0,0,0.04)]">
      <Image
        src={company.src}
        alt={company.name}
        width={120}
        height={48}
        className={`object-contain w-auto ${heightClass}`}
      />
    </div>
  )
}

// ─── Single row ───────────────────────────────────────────────────────────────

function InfiniteRow({
  companies,
  speed,
  reverse,
  autoX,
  navX,
  disabled,
}: {
  companies: Company[]
  speed:     number
  reverse:   boolean
  autoX:     ReturnType<typeof useMotionValue<number>>
  navX:      ReturnType<typeof useMotionValue<number>>
  disabled:  boolean
}) {
  const setWidth = companies.length * ITEM_W
  // Combine auto-scroll + manual offset — never conflict
  const x = useTransform([autoX, navX], ([a, n]: number[]) => a + n)

  useAnimationFrame((_, delta) => {
    if (disabled) return
    const step = (delta / 1000) * speed
    let next   = autoX.get() + (reverse ? step : -step)
    if (!reverse && next < -setWidth) next += setWidth
    if (reverse  && next > 0)         next -= setWidth
    autoX.set(next)
  })

  return (
    <div
      className="overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
      }}
    >
      <motion.div className="flex will-change-transform" style={{ x }}>
        {[...companies, ...companies].map((co, i) => (
          <LogoCard key={`${co.name}-${i}`} company={co} />
        ))}
      </motion.div>
    </div>
  )
}

// ─── Arrow button ─────────────────────────────────────────────────────────────

function ArrowBtn({ direction, onClick }: { direction: 'left' | 'right'; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={direction === 'left' ? 'Previous' : 'Next'}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={[
        'w-11 h-11 flex items-center justify-center rounded-full cursor-pointer',
        'bg-white border border-outline-subtle text-ink-muted',
        'hover:text-crimson hover:border-crimson/40 [@media(hover:none)]:hover:scale-100',
        'transition-colors duration-200',
        'shadow-[0_4px_16px_rgba(87,0,0,0.10)]',
      ].join(' ')}
    >
      <svg
        className="w-4 h-4"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {direction === 'left'
          ? <path d="M10 3L5 8L10 13" />
          : <path d="M6 3L11 8L6 13" />
        }
      </svg>
    </motion.button>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function BrotherInternships({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  const headerRef = useRef<HTMLDivElement>(null)
  const inView    = useInView(headerRef, { once: true, margin: '-60px' })
  const isReduced = useReducedMotion() ?? false

  let row1 = ROW_ONE
  let row2 = ROW_TWO
  try { if (contentBlocks['internships_row1']) { const p = JSON.parse(contentBlocks['internships_row1']); if (Array.isArray(p) && p.length) row1 = p } } catch {}
  try { if (contentBlocks['internships_row2']) { const p = JSON.parse(contentBlocks['internships_row2']); if (Array.isArray(p) && p.length) row2 = p } } catch {}

  const heading = contentBlocks['internships_heading'] ?? 'Internships & Careers'
  const body    = contentBlocks['internships_body']    ?? "Our brothers have gone on to intern and build careers at some of the most respected organizations across the country. These are a few of the places where Sigma Chi men have gained real-world experience."

  // Auto-scroll values (driven by useAnimationFrame in each row)
  const autoX1 = useMotionValue(0)
  const autoX2 = useMotionValue(0)

  // Manual nav offset (driven by spring on arrow click)
  const navX1 = useMotionValue(0)
  const navX2 = useMotionValue(0)

  const nav = (dir: 1 | -1) => {
    const delta = NAV_STEP * dir

    // Row 1 (left-scrolling): → means go further left (negative)
    animate(navX1, navX1.get() - delta, {
      type: 'spring', stiffness: 100, damping: 28,
      onComplete: () => {
        // Merge navX back into autoX so navX stays near zero (invisible reset)
        autoX1.set(autoX1.get() + navX1.get())
        navX1.set(0)
      },
    })

    // Row 2 (right-scrolling): → means go further right (positive)
    animate(navX2, navX2.get() + delta, {
      type: 'spring', stiffness: 100, damping: 28,
      onComplete: () => {
        autoX2.set(autoX2.get() + navX2.get())
        navX2.set(0)
      },
    })
  }

  return (
    <section className="bg-surface-container border-t border-outline-subtle">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="pt-16 md:pt-20 pb-10 md:pb-12 max-w-2xl"
        >
          <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-4">
            {contentBlocks['internships_eyebrow'] || 'Where Brothers Work'}
          </p>
          <h2
            className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            {heading}
          </h2>
          <p className="font-inter text-ink-muted text-lg leading-[1.65]">
            {body}
          </p>
        </motion.div>
      </div>

      {/* Rows — relative wrapper so arrows can float outside */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
        className="relative pb-16 md:pb-20"
      >
        {/* Rows + arrows — relative here so top-1/2 is rows height only */}
        <div className="relative">
          <div className="flex flex-col gap-4 overflow-hidden">
            <InfiniteRow
              companies={row1}
              speed={35}
              reverse={false}
              autoX={autoX1}
              navX={navX1}
              disabled={isReduced}
            />
            <InfiniteRow
              companies={row2}
              speed={35}
              reverse={true}
              autoX={autoX2}
              navX={navX2}
              disabled={isReduced}
            />
          </div>

          {/* Arrows — float at the vertical midpoint between the two rows */}
          <div className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 z-10">
            <ArrowBtn direction="left"  onClick={() => nav(-1)} />
          </div>
          <div className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 z-10">
            <ArrowBtn direction="right" onClick={() => nav(1)} />
          </div>
        </div>
      </motion.div>

      {/* Legal disclaimer */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 pb-8">
        <p className="font-inter text-ink-muted/40 text-[10px] leading-relaxed">
          Company logos are trademarks of their respective owners and are used solely to represent internship or employment experiences of chapter members. Use of these logos does not imply endorsement, sponsorship, or affiliation.
        </p>
      </div>
    </section>
  )
}

'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Brother {
  id: string
  name: string
  role?: string | null
  pledgeClass: number
  major?: string | null
  hometown?: string | null
  image?: string | null
}

interface SupabaseBrother {
  id: string
  name: string
  role: string | null
  pledge_class: number
  major: string | null
  hometown: string | null
  image_path: string | null
}

function fromSupabase(b: SupabaseBrother): Brother {
  return { id: b.id, name: b.name, role: b.role, pledgeClass: b.pledge_class, major: b.major, hometown: b.hometown, image: b.image_path ?? undefined }
}

// ─── Chapter data ─────────────────────────────────────────────────────────────

const BROTHERS: Brother[] = [
  // ── Class of 2021 ──
  { id: 'b001', name: 'James Whitfield',  role: 'Chapter President',   pledgeClass: 2021, major: 'Political Science',        hometown: 'Houston, TX'        },
  { id: 'b002', name: 'Carter Sullivan',  role: 'VP of Recruitment',   pledgeClass: 2021, major: 'Business Administration',   hometown: 'Dallas, TX'         },
  { id: 'b003', name: 'Marcus Reid',      role: 'VP of Scholarship',   pledgeClass: 2021, major: 'Finance',                   hometown: 'Austin, TX'         },
  { id: 'b004', name: 'Ethan Brooks',     role: 'Treasurer',           pledgeClass: 2021, major: 'Accounting',                hometown: 'San Antonio, TX'    },
  { id: 'b005', name: 'Noah Harrington',  role: 'Secretary',           pledgeClass: 2021, major: 'Communications',            hometown: 'Plano, TX'          },
  { id: 'b006', name: 'Liam Patterson',                                 pledgeClass: 2021, major: 'Mechanical Engineering',   hometown: 'College Station, TX'},

  // ── Class of 2022 ──
  { id: 'b007', name: 'William Chen',     role: 'Philanthropy Chair',  pledgeClass: 2022, major: 'Pre-Medicine',              hometown: 'Sugar Land, TX'     },
  { id: 'b008', name: 'Alexander Moore',                                pledgeClass: 2022, major: 'Computer Science',         hometown: 'Houston, TX'        },
  { id: 'b009', name: 'Benjamin Taylor',                                pledgeClass: 2022, major: 'Architecture',             hometown: 'Austin, TX'         },
  { id: 'b010', name: 'Samuel Rivera',                                  pledgeClass: 2022, major: 'Economics',                hometown: 'McAllen, TX'        },
  { id: 'b011', name: 'Jackson White',                                  pledgeClass: 2022, major: 'Marketing',                hometown: 'Katy, TX'           },
  { id: 'b012', name: 'Daniel Kim',                                     pledgeClass: 2022, major: 'Electrical Engineering',   hometown: 'Richardson, TX'     },

  // ── Class of 2023 ──
  { id: 'b013', name: 'Henry Martinez',                                 pledgeClass: 2023, major: 'Finance',                  hometown: 'Corpus Christi, TX' },
  { id: 'b014', name: 'Owen Thompson',    role: 'House Manager',       pledgeClass: 2023, major: 'Construction Science',      hometown: 'The Woodlands, TX'  },
  { id: 'b015', name: 'Lucas Anderson',                                 pledgeClass: 2023, major: 'Mechanical Engineering',   hometown: 'Frisco, TX'         },
  { id: 'b016', name: 'Mason Garcia',                                   pledgeClass: 2023, major: 'Pre-Law',                  hometown: 'El Paso, TX'        },
  { id: 'b017', name: 'Aiden Wilson',                                   pledgeClass: 2023, major: 'Aerospace Engineering',    hometown: 'Irving, TX'         },
  { id: 'b018', name: 'Caleb Johnson',                                  pledgeClass: 2023, major: 'Agricultural Economics',   hometown: 'Lubbock, TX'        },

  // ── Class of 2024 ──
  { id: 'b019', name: 'Ryan Scott',                                     pledgeClass: 2024, major: 'Undecided',                hometown: 'Houston, TX'        },
  { id: 'b020', name: 'Tyler Adams',                                    pledgeClass: 2024, major: 'Computer Science',         hometown: 'Austin, TX'         },
  { id: 'b021', name: 'Connor Evans',     role: 'Rush Chair',          pledgeClass: 2024, major: 'Business',                 hometown: 'Dallas, TX'         },
  { id: 'b022', name: 'Evan Turner',                                    pledgeClass: 2024, major: 'Civil Engineering',        hometown: 'San Marcos, TX'     },
  { id: 'b023', name: 'Jake Nelson',                                    pledgeClass: 2024, major: 'Biology',                  hometown: 'Midland, TX'        },
  { id: 'b024', name: 'Austin Carter',                                  pledgeClass: 2024, major: 'Finance',                  hometown: 'Round Rock, TX'     },
]

// ─── Filter config ────────────────────────────────────────────────────────────

function buildFilters(brothers: Brother[]) {
  const classes = [...new Set(brothers.map(b => b.pledgeClass))].sort((a, b) => b - a)
  return [
    { key: 'all', label: 'All Brothers' },
    ...classes.map(year => ({ key: String(year), label: `Class of '${String(year).slice(2)}` })),
  ]
}

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

// ─── Portrait placeholder ─────────────────────────────────────────────────────

function Portrait({ brother }: { brother: Brother }) {
  if (brother.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={brother.image}
        alt={brother.name}
        className="w-full h-full object-cover object-top"
      />
    )
  }
  return (
    <div className="w-full h-full bg-gradient-to-br from-surface-container to-surface-highest flex items-center justify-center relative overflow-hidden">
      <span
        className="font-serif font-bold text-crimson select-none pointer-events-none opacity-[0.09]"
        style={{ fontSize: 'clamp(4rem, 8vw, 7rem)', lineHeight: 1 }}
        aria-hidden="true"
      >
        {brother.name.charAt(0)}
      </span>
    </div>
  )
}

// ─── Brother card ─────────────────────────────────────────────────────────────

function BrotherCard({ brother }: { brother: Brother }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={{ duration: 0.25, ease: EASE }}
      whileHover={{
        scale: 1.025,
        boxShadow: '0 12px 36px rgba(87,0,0,0.11)',
      }}
      style={{ boxShadow: '0 2px 12px rgba(87,0,0,0.05)' }}
      className="bg-white border border-outline-subtle border-t-[2px] border-t-gold rounded-[4px] overflow-hidden cursor-default [@media(hover:none)]:!transform-none"
    >
      {/* Portrait */}
      <div className="aspect-[3/4] overflow-hidden">
        <Portrait brother={brother} />
      </div>

      {/* Info */}
      <div className="px-4 py-4">
        {/* Role — only shown when present */}
        {brother.role && (
          <p className="font-inter text-[9px] font-semibold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-crimson mb-1 leading-snug">
            {brother.role}
          </p>
        )}

        {/* Name */}
        <h3 className="font-serif text-ink font-bold text-[1rem] sm:text-[1.05rem] leading-snug mb-2">
          {brother.name}
        </h3>

        {/* Hairline */}
        <div className="w-6 h-px bg-gold mb-2" aria-hidden="true" />

        {/* Major + class year */}
        <div className="flex flex-col gap-0.5">
          {brother.major && (
            <p className="font-inter text-[12px] text-ink-muted leading-snug break-words">
              {brother.major}
            </p>
          )}
          <p className="font-inter text-[11px] font-medium text-outline tracking-wide">
            Pledge Class {brother.pledgeClass}
          </p>
        </div>
      </div>
    </motion.article>
  )
}

// ─── Filter tabs ──────────────────────────────────────────────────────────────

function FilterTabs({
  active,
  onChange,
  count,
  filters,
}: {
  active: string
  onChange: (key: string) => void
  count: number
  filters: { key: string; label: string }[]
}) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-y-4 mb-10">
      {/* Scrollable tab row on mobile */}
      <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto pb-1 -mb-1 scrollbar-hide">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={[
              'shrink-0 font-inter text-[11px] font-semibold tracking-[0.08em] sm:tracking-[0.12em] uppercase px-3 sm:px-4 py-2.5 rounded-[4px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson',
              active === key
                ? 'bg-crimson text-on-crimson'
                : 'text-ink-muted hover:text-ink hover:bg-surface-container',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Count badge */}
      <p className="font-inter text-[12px] text-outline tracking-wide shrink-0">
        {count} {count === 1 ? 'brother' : 'brothers'}
      </p>
    </div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────

function RosterHeader() {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: EASE }}
      className="pt-0 pb-10 md:pb-12"
    >
      <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-3">
        {BROTHERS.length} Active Brothers
      </p>
      <h2
        className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em]"
        style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
      >
        The Brotherhood
      </h2>
    </motion.div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function BrothersRoster({ data }: { data?: SupabaseBrother[] }) {
  const brothers = data ? data.map(fromSupabase) : BROTHERS
  const filters = buildFilters(brothers)
  const [activeFilter, setActiveFilter] = useState('all')

  const filtered = activeFilter === 'all'
    ? brothers
    : brothers.filter(b => String(b.pledgeClass) === activeFilter)

  return (
    <section
      aria-label="Chapter roster"
      className="bg-cream border-t border-outline-subtle"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-20 pb-24 md:pb-32">
        <RosterHeader />
        <FilterTabs
          active={activeFilter}
          onChange={setActiveFilter}
          count={filtered.length}
          filters={filters}
        />

        {/*
          layout on the grid wrapper → Framer Motion animates reflow when
          the number of items changes (cards smoothly move to new positions).
          AnimatePresence mode="popLayout" → exiting cards animate out while
          entering cards animate in simultaneously (no layout jump).
        */}
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map(brother => (
              <BrotherCard key={brother.id} brother={brother} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

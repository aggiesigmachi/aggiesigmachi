'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

export interface BrotherQuote {
  quote: string
  name:  string
  year:  string
  role:  string
}

const DEFAULT_QUOTES: BrotherQuote[] = [
  {
    quote: 'Sigma Chi is the best decision I made at Texas A&M. The brotherhood here is unlike anything else on campus.',
    name:  'James Whitfield',
    year:  "Class of '25",
    role:  'Chapter President',
  },
  {
    quote: 'The network and leadership I gained through this chapter opened doors I never expected. This brotherhood prepares you for life.',
    name:  'Carter Sullivan',
    year:  "Class of '26",
    role:  'VP of Recruitment',
  },
  {
    quote: "From the first day, this chapter pushed me to be a better man in every area of life. I wouldn't trade this experience for anything.",
    name:  'Marcus Reid',
    year:  "Class of '26",
    role:  'VP of Scholarship',
  },
]

function QuoteCard({ quote, index }: { quote: BrotherQuote; index: number }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.14, ease: EASE }}
      className="flex flex-col gap-5 bg-white border border-outline-subtle hover:border-gold rounded-[4px] px-7 py-8 transition-colors duration-300"
      style={{ boxShadow: '0 2px 12px rgba(87,0,0,0.06)' }}
    >
      {/* Opening quotation mark */}
      <span
        className="font-serif text-gold leading-none select-none"
        style={{ fontSize: '4rem', lineHeight: 1 }}
        aria-hidden="true"
      >
        "
      </span>

      {/* Quote text */}
      <blockquote className="font-serif text-ink italic leading-[1.65] flex-1" style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)' }}>
        {quote.quote}
      </blockquote>

      {/* Divider */}
      <div className="w-8 h-px bg-gold/40" aria-hidden="true" />

      {/* Attribution */}
      <div className="flex flex-col gap-0.5">
        <p className="font-inter text-gold font-semibold text-[13px] tracking-[0.04em]">
          {quote.name}
        </p>
        <p className="font-inter text-ink-muted text-[11px] tracking-[0.08em]">
          {quote.role}{quote.year ? ` · ${quote.year}` : ''}
        </p>
      </div>
    </motion.div>
  )
}

export default function BrotherQuotes({
  quotes = DEFAULT_QUOTES,
  heading = 'In Their Own Words',
  eyebrow = 'Brother Testimonials',
}: {
  quotes?: BrotherQuote[]
  heading?: string
  eyebrow?: string
}) {
  const headerRef  = useRef<HTMLDivElement>(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' })

  const displayQuotes = quotes.length ? quotes : DEFAULT_QUOTES

  return (
    <section aria-labelledby="quotes-heading" className="relative bg-cream overflow-hidden">

      {/* Ghost watermark */}
      <span
        className="pointer-events-none select-none absolute -bottom-8 -right-10 font-serif font-bold uppercase leading-none"
        style={{ fontSize: 'clamp(8rem, 20vw, 18rem)', color: 'rgba(87,0,0,0.04)' }}
        aria-hidden="true"
      >
        ΣΧ
      </span>

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24">

        {/* Section header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-10 md:mb-14"
        >
          <p className="font-inter text-[11px] font-semibold tracking-[0.22em] uppercase text-crimson mb-3">
            {eyebrow}
          </p>
          <h2
            id="quotes-heading"
            className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            {heading}
          </h2>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {displayQuotes.slice(0, 3).map((q, i) => (
            <QuoteCard key={i} quote={q} index={i} />
          ))}
        </div>

      </div>
    </section>
  )
}

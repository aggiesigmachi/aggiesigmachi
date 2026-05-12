'use client'

import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

interface ValueProp {
  num:    string
  title:  string
  body:   string
  quote?: { text: string; author: string }
}

function buildValueProps(brothers: string, gpa: string): ValueProp[] {
  return [
    {
      num:   '01',
      title: 'A Lifelong Network',
      body:  `${brothers} brothers strong on campus and over 300,000 initiated members worldwide. The relationships you build in Sigma Chi outlast your college years and define your professional life for decades.`,
    },
    {
      num:   '02',
      title: 'Academic Excellence',
      body:  `Our chapter GPA of ${gpa} is the 2nd highest on campus. ${brothers} brothers hold each other accountable — studying together, tutoring each other, and setting a standard the university recognizes.`,
    },
    {
      num:   '03',
      title: 'Leadership by Design',
      body:  'The last three senior class presidents at Texas A&M have all come from the Eta Upsilon Chapter. Sigma Chi is a proving ground — the men who lead here go on to lead in every field that matters.',
    },
    {
      num:   '04',
      title: 'A Home at Texas A&M',
      body:  'Our chapter house is more than an address — it is a place to study, to rest, and to belong. You will always have a home in this brotherhood.',
      quote: {
        text:   'Sigma Chi is the best decision I made at Texas A&M.',
        author: 'Collin Miller \'26',
      },
    },
  ]
}

// ─── Gold top-edge shimmer — shared by both faces ─────────────────────────────

function GoldLine() {
  return (
    <div
      className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
      style={{ background: 'linear-gradient(90deg, transparent, rgba(119,90,25,0.5), transparent)' }}
      aria-hidden="true"
    />
  )
}

// ─── Feature Card ─────────────────────────────────────────────────────────────

function FeatureCard({ prop, delay }: { prop: ValueProp; delay: number }) {
  const ref          = useRef<HTMLDivElement>(null)
  const inView       = useInView(ref, { once: true, margin: '-80px' })
  const shouldReduce = useReducedMotion()
  const [flipped, setFlipped] = useState(false)

  const CARD_BASE = 'rounded-[2px] border border-outline-subtle bg-white overflow-hidden'
  const CARD_HEIGHT = prop.quote ? 'min-h-[400px] sm:min-h-[360px] lg:min-h-[300px]' : 'min-h-[260px]'
  const SHADOW    = '0 2px 12px rgba(87,0,0,0.05)'

  // ── Reduced motion: skip flip, show back content as normal card ──────────────
  if (shouldReduce) {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.72, ease: EASE, delay }}
        className={`${CARD_BASE} relative flex flex-col gap-5 p-6 md:p-8`}
        style={{ boxShadow: SHADOW }}
      >
        <GoldLine />
        <div className="flex items-center gap-3">
          <span className="font-inter text-[11px] font-semibold tracking-[0.25em] uppercase text-gold">{prop.num}</span>
          <div className="flex-1 h-px bg-outline-subtle" />
        </div>
        <h3 className="font-serif text-ink font-bold leading-snug tracking-[-0.01em]" style={{ fontSize: 'clamp(1.2rem, 2.4vw, 1.45rem)' }}>
          {prop.title}
        </h3>
        <div className="h-[2px] w-8 -mt-1 bg-gold" aria-hidden="true" />
        <p className="font-inter text-ink-muted text-[14px] md:text-[15px] leading-[1.8]">{prop.body}</p>
        {prop.quote && (
          <blockquote className="mt-auto border-l-2 border-gold/50 pl-4 pt-1">
            <p className="font-serif text-ink italic text-[13px] md:text-[14px] leading-[1.75] mb-2">"{prop.quote.text}"</p>
            <cite className="block font-inter text-[10px] font-semibold tracking-[0.12em] sm:tracking-[0.15em] uppercase text-gold not-italic leading-relaxed break-words">— {prop.quote.author}</cite>
          </blockquote>
        )}
      </motion.div>
    )
  }

  // ── Normal: flip card ────────────────────────────────────────────────────────
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 48 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.72, ease: EASE, delay }}
      className={`cursor-pointer ${CARD_HEIGHT}`}
      style={{ perspective: '1000px' }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped(f => !f)}
    >
      {/* 3D inner wrapper */}
      <div
        className={`relative ${CARD_HEIGHT}`}
        style={{
          transformStyle: 'preserve-3d',
          transform:      `rotateY(${flipped ? 180 : 0}deg)`,
          transition:     'transform 0.65s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
      >

        {/* ── FRONT ── big title, no body ──────────────────────────────────── */}
        <div
          className={`${CARD_BASE} absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 md:p-8`}
          style={{ backfaceVisibility: 'hidden', boxShadow: SHADOW }}
        >
          <GoldLine />

          {/* Ghost number */}
          <span
            style={{
              fontSize:  'clamp(7rem, 14vw, 11rem)',
              lineHeight: 1,
              color:     'rgba(32,26,26,0.05)',
            }}
            className="absolute -top-4 -right-1 font-serif font-bold select-none pointer-events-none"
            aria-hidden="true"
          >
            {prop.num}
          </span>

          {/* Number badge */}
          <span className="font-inter text-[11px] font-semibold tracking-[0.25em] uppercase text-gold">
            {prop.num}
          </span>

          {/* Big title — the only text the user sees before hover */}
          <h3
            className="font-serif text-ink font-bold leading-tight tracking-[-0.01em] text-center"
            style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)' }}
          >
            {prop.title}
          </h3>

          {/* Gold accent bar */}
          <div className="w-8 h-[2px] bg-gold" aria-hidden="true" />

          {/* Subtle hint */}
          <p className="font-inter text-[10px] tracking-[0.18em] uppercase mt-1" style={{ color: 'rgba(142,112,108,0.5)' }}>
            Hover to reveal
          </p>
        </div>

        {/* ── BACK ── all content ───────────────────────────────────────────── */}
        <div
          className={`${CARD_BASE} absolute inset-0 flex flex-col ${prop.quote ? 'gap-2 p-5 md:p-6' : 'gap-5 p-6 md:p-8'}`}
          style={{
            backfaceVisibility: 'hidden',
            transform:          'rotateY(180deg)',
            boxShadow:          SHADOW,
          }}
        >
          <GoldLine />

          {/* Number badge + hairline */}
          <div className="flex items-center gap-3">
            <span className="font-inter text-[11px] font-semibold tracking-[0.25em] uppercase text-gold">{prop.num}</span>
            <div className="flex-1 h-px bg-outline-subtle" />
          </div>

          {/* Title */}
          <h3
            className="font-serif text-ink font-bold leading-snug tracking-[-0.01em]"
            style={{ fontSize: 'clamp(1.2rem, 2.4vw, 1.45rem)' }}
          >
            {prop.title}
          </h3>

          {/* Gold accent bar */}
          <div className="h-[2px] w-8 -mt-1 bg-gold" aria-hidden="true" />

          {/* Body */}
          <p className="font-inter text-ink-muted text-[14px] md:text-[15px] leading-[1.8]">
            {prop.body}
          </p>

          {/* Quote — card 04 only */}
          {prop.quote && (
            <blockquote className="border-l-2 border-gold/50 pl-4 pt-1">
              <p className="font-serif text-ink italic text-[13px] md:text-[14px] leading-[1.75] mb-2">
                "{prop.quote.text}"
              </p>
              <cite className="block font-inter text-[10px] font-semibold tracking-[0.12em] sm:tracking-[0.15em] uppercase text-gold not-italic leading-relaxed break-words">
                — {prop.quote.author}
              </cite>
            </blockquote>
          )}
        </div>

      </div>
    </motion.div>
  )
}

// ─── Section Header ────────────────────────────────────────────────────────────

function SectionHeader({ eyebrow, heading, body }: { eyebrow: string; heading: string; body: string }) {
  const ref          = useRef<HTMLDivElement>(null)
  const inView       = useInView(ref, { once: true, margin: '-60px' })
  const shouldReduce = useReducedMotion()

  return (
    <div ref={ref} className="relative pt-14 md:pt-20 pb-8 md:pb-10 overflow-hidden">
      <span
        style={{
          fontSize:  'clamp(5rem, 18vw, 14rem)',
          lineHeight: 1,
          color:     'rgba(32,26,26,0.04)',
        }}
        className="absolute top-1/2 left-0 -translate-y-1/2 font-serif font-bold uppercase select-none pointer-events-none whitespace-nowrap"
        aria-hidden="true"
      >
        Rush
      </span>

      <motion.div
        initial={{ opacity: 0, y: shouldReduce ? 0 : 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative max-w-3xl"
      >
        <p className="font-inter text-[11px] font-semibold tracking-[0.22em] uppercase text-crimson mb-6">
          {eyebrow}
        </p>

        <h2
          id="why-rush-heading"
          className="font-serif text-ink font-bold leading-[0.92] tracking-[-0.02em] mb-6"
          style={{ fontSize: 'clamp(2.6rem, 6vw, 4.5rem)' }}
        >
          {heading}
        </h2>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.75, ease: EASE, delay: 0.3 }}
          className="w-16 h-[2px] origin-left mb-6 bg-gold"
          aria-hidden="true"
        />

        <p className="font-inter text-ink-muted text-base md:text-lg leading-[1.65] max-w-xl">
          {body}
        </p>
      </motion.div>
    </div>
  )
}

// ─── Main Export ───────────────────────────────────────────────────────────────

export default function WhyRush({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  const brothers = contentBlocks['chapter_stat_brothers'] ?? '133'
  const gpa      = contentBlocks['chapter_stat_gpa']      ?? '3.414'

  let valueProps = buildValueProps(brothers, gpa)
  if (contentBlocks['why_rush_cards']) {
    try {
      const parsed = JSON.parse(contentBlocks['why_rush_cards'])
      if (Array.isArray(parsed) && parsed.length) {
        valueProps = parsed.map((c: { num: string; title: string; body: string; quoteText?: string; quoteAuthor?: string }) => ({
          num: c.num, title: c.title, body: c.body,
          ...(c.quoteText ? { quote: { text: c.quoteText, author: c.quoteAuthor ?? '' } } : {}),
        }))
      }
    } catch {}
  }

  return (
    <section
      id="why-rush"
      aria-labelledby="why-rush-heading"
      className="relative overflow-hidden bg-cream"
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full blur-[140px]"
          style={{ background: 'rgba(119,90,25,0.06)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[120px]"
          style={{ background: 'rgba(87,0,0,0.05)' }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader
          eyebrow={contentBlocks['why_rush_eyebrow'] || 'Eta Upsilon Chapter · Texas A&M'}
          heading={contentBlocks['why_rush_heading'] || 'Why Rush Sigma Chi'}
          body={contentBlocks['why_rush_body'] || 'Joining Sigma Chi is one of the most impactful decisions you will make at Texas A&M. Here is what sets the Eta Upsilon Chapter apart.'}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 pb-12 md:pb-20">
          {valueProps.map((prop, i) => (
            <FeatureCard key={prop.title} prop={prop} delay={i * 0.12} />
          ))}
        </div>
      </div>
    </section>
  )
}

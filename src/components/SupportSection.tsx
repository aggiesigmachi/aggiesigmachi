'use client'

/*
  SupportSection — Donor engagement CTA.

  Uses bg-crimson — the "Full-Bleed Crimson" treatment (DESIGN.md).
  This creates the same bookending as the main page:
    hero (crimson) → cream content → crimson bookend → footer (crimson)

  Copy, spacing, and CTAButton variants mirror the Footer and existing CTA patterns:
    - gold-light eyebrow on crimson (matches Footer headings)
    - cream headline (matches Hero.tsx text-white / cream)
    - cream/65 body (matches RecruitmentHero subtitle)
    - Heritage Divider from DESIGN.md (same as Footer)
    - CTAButton: "gold" fill (primary action) + "ghost" (secondary — cream outline)
*/

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import CTAButton from './CTAButton'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

function HeritageDivider() {
  return (
    <div className="flex items-center gap-4 mb-10" role="separator" aria-hidden="true">
      <div className="flex-1 h-px bg-crimson-container" />
      <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0 text-gold-light" fill="currentColor">
        <rect x="1" y="1" width="6" height="6" transform="rotate(45 4 4)" />
      </svg>
      <div className="flex-1 h-px bg-crimson-container" />
    </div>
  )
}

export default function SupportSection() {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section
      id="support"
      aria-labelledby="support-heading"
      className="bg-crimson"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="max-w-2xl mx-auto text-center"
        >
          {/* Eyebrow — label-caps, gold-light on crimson (matches Footer) */}
          <p className="font-inter text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-gold-light mb-4 leading-snug">
            Alumni &amp; Donors
          </p>

          {/* Headline */}
          <h2
            id="support-heading"
            className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em] mb-6"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)' }}
          >
            Help Build the Next Generation
          </h2>

          {/* Body */}
          <p className="font-inter text-cream/65 text-base md:text-lg leading-[1.65] mb-3">
            Alumni donors sustain the Eta Upsilon Chapter&apos;s mission. Your support
            funds scholarships, the chapter house, and the recruitment effort that
            brings the next class of brothers to Texas A&amp;M.
          </p>

          {/* Impact statement — set apart with extra weight */}
          <p className="font-serif text-gold-light italic text-lg md:text-xl mb-10">
            Every gift, every connection, every visit shapes who we become.
          </p>

          <HeritageDivider />

          {/* CTAs */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <CTAButton
              label="Support the Chapter"
              href="#support"
              variant="gold"
            />
            <CTAButton
              label="Alumni Portal"
              href="https://www.trailblaize.net/"
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

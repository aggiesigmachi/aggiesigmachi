'use client'

/*
  RecruitmentHero — mirrors Hero.tsx exactly.

  Identical:
    - bg image, overlay layers, container/fadeUp variants
    - eyebrow label-caps, serif headline, scroll indicator
    - spacing scale (pt-20/24, mb-5/6, etc.)

  Differs only in copy and CTAs (no stat cards — cleaner for conversion).
*/

import { motion } from 'framer-motion'
import Image from 'next/image'
import CTAButton from './CTAButton'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
}

export default function RecruitmentHero({
  imageSrc       = '/images/rush.jpg',
  brothers       = '133',
  eyebrow        = 'Fall 2026 Rush · Eta Upsilon Chapter',
  headline       = 'Begin Your Brotherhood',
  subtext,
  ctaPrimary     = 'Rush Now',
  ctaSecondary   = 'Meet the Chapter',
  scrollLabel    = 'Learn More',
}: {
  imageSrc?: string; brothers?: string; eyebrow?: string; headline?: string
  subtext?: string; ctaPrimary?: string; ctaSecondary?: string; scrollLabel?: string
}) {
  return (
    <section
      className="relative min-h-screen min-h-[100svh] min-h-dvh flex flex-col items-center justify-center overflow-hidden"
      aria-label="Recruitment hero"
    >
      {/* Background image — same as homepage */}
      <div className="absolute inset-0 scale-105">
        <Image
          src={imageSrc}
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
          aria-hidden="true"
        />
      </div>

      {/* Overlay — identical crimson layers to Hero.tsx */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#600000]/88 via-[#800000]/82 to-[#600000]/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#500000]/50 via-transparent to-[#500000]/50" />

      {/* Content */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col items-center text-center px-5 sm:px-6 md:px-10 max-w-5xl w-full pt-20 pb-24 md:pt-24 md:pb-0"
      >
        {/* Eyebrow — label-caps, gold-light (same as Hero.tsx) */}
        <motion.p
          variants={fadeUp}
          className="font-inter text-gold-light text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] sm:tracking-[0.35em] uppercase mb-5 md:mb-6 leading-relaxed"
        >
          {eyebrow}
        </motion.p>

        {/* Headline — all-caps serif (same scale as Hero.tsx) */}
        <motion.h1
          variants={fadeUp}
          className="hero-headline font-serif text-white font-bold tracking-[0.02em] sm:tracking-[0.04em] leading-[0.95] uppercase mb-4 md:mb-5 max-w-full"
        >
          {headline}
        </motion.h1>

        {/* Recruitment subtext */}
        <motion.p
          variants={fadeUp}
          className="font-inter text-cream/65 text-base md:text-lg font-light leading-relaxed max-w-md mb-10 md:mb-12"
        >
          {subtext || `Join ${brothers} brothers who chose character, scholarship, and leadership — a decision that lasts a lifetime.`}
        </motion.p>

        {/* CTAs — gold primary + ghost secondary (same variants as existing usage) */}
        <motion.div
          variants={fadeUp}
          className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap w-full"
        >
          <CTAButton label={ctaPrimary}   href="#rush-info" variant="gold"  />
          <CTAButton label={ctaSecondary} href="/brothers"  variant="ghost" />
        </motion.div>
      </motion.div>

      {/* Scroll indicator — same as Hero.tsx */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 pointer-events-none"
        aria-hidden="true"
      >
        <span className="font-inter text-cream/50 text-[10px] font-semibold tracking-[0.28em] uppercase">
          {scrollLabel}
        </span>
        <div className="scroll-bounce w-px h-10 bg-gradient-to-b from-cream/50 to-transparent" />
      </motion.div>
    </section>
  )
}

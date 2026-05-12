'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import StatCard from './StatCard'

const DEFAULT_STATS = [
  { key: 'chapter_stat_brothers', value: '133',  label: 'Active Brothers'    },
  { key: 'chapter_stat_gpa',      value: '3.41', label: 'Chapter GPA'        },
  { key: 'chapter_stat_years',    value: '50',   label: 'Years of Excellence' },
]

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

interface HeroProps {
  imageSrc?:      string
  headline?:      string
  subtitle?:      string
  scrollLabel?:   string
  showStats?:     boolean
  showMotto?:     boolean
  contentBlocks?: Record<string, string>
}

export default function Hero({
  imageSrc      = '/images/hero.jpg',
  headline      = 'Sigma Chi Fraternity',
  subtitle,
  scrollLabel   = 'Learn More',
  showStats     = true,
  showMotto     = true,
  contentBlocks = {},
}: HeroProps) {
  const STATS = DEFAULT_STATS.map(s => {
    const override = contentBlocks[s.key]
    return override ? { ...s, value: override } : s
  })
  return (
    <section
      className="relative min-h-screen min-h-[100svh] min-h-dvh flex flex-col items-center justify-center overflow-hidden"
      aria-label="Hero section"
    >
      {/* Background image */}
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

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#600000]/88 via-[#800000]/82 to-[#600000]/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#500000]/50 via-transparent to-[#500000]/50" />

      {/* Content */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col items-center text-center px-5 sm:px-6 md:px-10 max-w-5xl w-full pt-20 pb-24 md:pt-24 md:pb-0"
      >
        <motion.p
          variants={fadeUp}
          className="font-inter text-gold-light text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] sm:tracking-[0.35em] uppercase mb-5 md:mb-6 leading-relaxed"
        >
          {contentBlocks['hero_eyebrow'] || 'The Eta Upsilon Chapter'}
        </motion.p>

        <motion.h1
          variants={fadeUp}
          className="hero-headline font-serif text-white font-bold tracking-[0.02em] sm:tracking-[0.04em] leading-[0.95] uppercase mb-4 md:mb-5 break-words max-w-full"
        >
          {headline}
        </motion.h1>

        {subtitle && (
          <motion.p
            variants={fadeUp}
            className="font-inter text-cream/70 text-base md:text-lg font-light leading-relaxed max-w-xl mb-6 md:mb-8"
          >
            {subtitle}
          </motion.p>
        )}

        {showMotto && <motion.p
          variants={fadeUp}
          className="font-serif text-gold-light italic text-lg md:text-xl mb-10 md:mb-16"
        >
          {contentBlocks['hero_motto'] || 'In Hoc Signo Vinces'}
        </motion.p>}

        {showStats && <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-3 sm:gap-4 w-full mb-10 md:mb-14"
          role="list"
          aria-label="Chapter statistics"
        >
          {STATS.map(({ key, ...stat }) => (
            <div key={key} role="listitem" className={stat.label === 'Years of Excellence' ? 'col-span-2 sm:col-span-1' : ''}>
              <StatCard {...stat} />
            </div>
          ))}
        </motion.div>}
      </motion.div>

      {/* Scroll indicator */}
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

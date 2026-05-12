'use client'

/*
  ChapterImpact — "Brothers Beyond the Chapter"
  Color theme: bg-crimson glass — matches RushTeam / team-section-1.tsx exactly.

  Card tokens (from team-section-1.tsx):
    bg:     bg-[#570000]/40 backdrop-blur-md
    border: border-[#e2bfb9]/20  border-t-[2px] border-t-gold-light
    shadow: 0 4px 24px rgba(0,0,0,0.20)
    hover:  0 20px 60px rgba(0,0,0,0.50) + 0 8px 24px rgba(201,168,76,0.15)
    text:   text-cream / text-gold-light / text-cream/55
*/

import { useRef, useEffect, useState } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import Image from 'next/image'

// ─── Constants ────────────────────────────────────────────────────────────────

const EASE        = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]
const TILT_SPRING = { stiffness: 260, damping: 28 }

// Shadows — identical to team-section-1.tsx hover values
const SHADOW_REST  = '0 4px 24px rgba(0,0,0,0.20)'
const SHADOW_HOVER = '0 20px 60px rgba(0,0,0,0.50), 0 8px 24px rgba(201,168,76,0.15)'

// ─── Data ─────────────────────────────────────────────────────────────────────

interface StatItem {
  value:     number
  decimals?: number
  suffix?:   string
  label:     string
  key?:      string
}

const CHAPTER_STATS: StatItem[] = [
  { value: 133,   label: 'Active Brothers',        key: 'chapter_stat_brothers'            },
  { value: 61,    label: 'New Brothers This Year', key: 'chapter_stat_new_brothers'        },
  { value: 3.414, decimals: 3, label: 'Chapter GPA', key: 'chapter_stat_gpa'              },
  { value: 1400,  suffix: '+', label: 'Service Hours', key: 'chapter_stat_service_hours'  },
  { value: 5,     label: 'Philanthropy Events',    key: 'chapter_stat_philanthropy_events' },
]

const CAMPUS_STATS: StatItem[] = [
  { value: 5,  label: 'Student Senate Members'      },
  { value: 6,  label: '1879 Ambassadors'             },
  { value: 1,  label: 'Maroon Coat'                  },
  { value: 10, label: 'TRIP Members'                 },
  { value: 3,  label: 'Aggies on Wall Street'        },
  { value: 5,  label: 'Business Honors Students'     },
  { value: 7,  label: 'IFC LEAD Members'             },
  { value: 2,  label: 'IFC JBoard Members'           },
  { value: 2,  label: 'Student Fees Advisory Board'  },
]

const DEFAULT_MOSAIC_CELLS = [
  { src: '/images/recruitment-2.jpg',              id: 'img_mosaic_brotherhood', label: 'Brotherhood',        cell: 'col-span-2 md:row-span-2', priority: true,  sizes: '(max-width: 768px) 100vw, 50vw', quality: 90 },
  { src: '/images/mosaic/tradition.jpg',            id: 'img_mosaic_tradition',   label: 'Tradition',          cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/mosaic/excellence.jpg',           id: 'img_mosaic_excellence',  label: 'Excellence',         cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/mosaic/leadership.jpg',           id: 'img_mosaic_leadership',  label: 'Leadership',         cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/mosaic/service.jpg',              id: 'img_mosaic_service',     label: 'Service',            cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/mosaic/in-hoc-signo-vinces.jpg',  id: 'img_mosaic_in_hoc',      label: 'In Hoc Signo Vinces', cell: 'col-span-2',             priority: false, sizes: '(max-width: 768px) 100vw, 50vw', quality: 85 },
  { src: '/images/mosaic/legacy.jpg',               id: 'img_mosaic_legacy',      label: 'Legacy',             cell: 'col-span-2',               priority: false, sizes: '(max-width: 768px) 100vw, 50vw', quality: 85 },
]

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useTilt(maxDeg = 7) {
  const mx      = useMotionValue(0)
  const my      = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [maxDeg, -maxDeg]), TILT_SPRING)
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-maxDeg, maxDeg]), TILT_SPRING)

  return {
    rotateX,
    rotateY,
    onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
      const r = e.currentTarget.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    onMouseLeave() { mx.set(0); my.set(0) },
  }
}

function useCountUp(end: number, decimals = 0) {
  const ref    = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })

  useEffect(() => {
    if (!inView) return
    const el = ref.current
    if (!el) return
    const dur = 2200
    const t0  = performance.now()
    let raf: number

    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1)
      const v = (1 - Math.pow(1 - p, 3)) * end
      el.textContent = decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString()
      if (p < 1) raf = requestAnimationFrame(tick)
      else el.textContent = decimals > 0 ? end.toFixed(decimals) : end.toLocaleString()
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, end, decimals])

  return ref
}

function useIsCoarsePointer() {
  const [isCoarse, setIsCoarse] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(hover: none), (pointer: coarse)')
    const update = () => setIsCoarse(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return isCoarse
}

// ─── Section intro ────────────────────────────────────────────────────────────

function SectionIntro({ eyebrow, heading, subheading }: { eyebrow: string; heading: string; subheading: string }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })

  const container = {
    hidden: {},
    show:   { transition: { staggerChildren: 0.11, delayChildren: 0 } },
  }
  const fadeUp = {
    hidden: { opacity: 0, y: 28 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
  }

  return (
    <motion.div
      ref={ref}
      variants={container}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className="max-w-3xl"
    >
      <motion.p
        variants={fadeUp}
        className="font-inter text-[11px] font-semibold tracking-[0.2em] uppercase text-gold-light mb-5"
      >
        {eyebrow}
      </motion.p>

      <motion.h2
        variants={fadeUp}
        id="impact-heading"
        className="font-serif text-cream font-bold leading-[0.92] tracking-[-0.02em] mb-6"
        style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)' }}
      >
        {heading}
      </motion.h2>

      <motion.div
        variants={{
          hidden: { scaleX: 0, opacity: 0 },
          show:   { scaleX: 1, opacity: 1, transition: { duration: 0.65, ease: EASE, delay: 0.1 } },
        }}
        className="w-10 h-[2px] origin-left bg-gold-light mb-6"
        aria-hidden="true"
      />

      <motion.p
        variants={fadeUp}
        className="font-inter text-cream/65 text-base md:text-lg leading-[1.75] max-w-xl"
      >
        {subheading}
      </motion.p>
    </motion.div>
  )
}

// ─── Block label ──────────────────────────────────────────────────────────────

function BlockLabel({ label, delay = 0 }: { label: string; delay?: number }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: EASE, delay }}
      className="flex items-center gap-3 mb-8"
    >
      <div className="w-5 h-px bg-gold-light/50" aria-hidden="true" />
      <p className="font-inter text-[10px] font-semibold tracking-[0.2em] uppercase text-gold-light">
        {label}
      </p>
    </motion.div>
  )
}

// ─── Glass stat card ──────────────────────────────────────────────────────────

function ImpactCard({
  stat,
  delay,
  isReduced,
}: {
  stat:      StatItem
  delay:     number
  isReduced: boolean
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const inView  = useInView(wrapRef, { once: true, margin: '-20px' })
  const tilt    = useTilt(7)
  const numRef  = useCountUp(stat.value, stat.decimals ?? 0)

  return (
    <div
      ref={wrapRef}
      style={isReduced ? undefined : { perspective: '800px' }}
    >
      <motion.div
        initial={{ opacity: 0, y: isReduced ? 0 : 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: EASE, delay: isReduced ? 0 : delay }}
      >
        <motion.div
          style={{
            rotateX:        isReduced ? 0 : tilt.rotateX,
            rotateY:        isReduced ? 0 : tilt.rotateY,
            transformStyle: isReduced ? 'flat' : 'preserve-3d',
            boxShadow:      SHADOW_REST,
          }}
          whileHover={isReduced ? {} : {
            boxShadow:   SHADOW_HOVER,
            borderColor: 'rgba(226,191,185,0.50)',
          }}
          onMouseMove={isReduced ? undefined : tilt.onMouseMove}
          onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative backdrop-blur-md bg-[#570000]/40 border border-[#e2bfb9]/20 border-t-[2px] border-t-gold-light rounded-[4px] px-4 sm:px-5 py-7 text-center overflow-hidden [@media(hover:none)]:!transform-none cursor-default"
        >
          {/* Stat number */}
          <p
            className="font-serif text-gold-light font-bold leading-none mb-3"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}
          >
            <span ref={numRef}>0</span>
            {stat.suffix && (
              <span className="text-gold-light/60">{stat.suffix}</span>
            )}
          </p>

          {/* Hairline */}
          <div className="w-6 h-px bg-gold-light/25 mx-auto mb-3" aria-hidden="true" />

          {/* Label */}
          <p className="font-inter text-cream/55 text-[10px] sm:text-[11px] font-semibold tracking-[0.13em] uppercase leading-snug">
            {stat.label}
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

// ─── Campus involvement tile ──────────────────────────────────────────────────

function CampusTile({
  stat,
  delay,
  isReduced,
  isTouch,
}: {
  stat:      StatItem
  delay:     number
  isReduced: boolean
  isTouch:    boolean
}) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })
  const numRef = useCountUp(stat.value)
  const shouldAnimate = !isReduced && !isTouch

  return (
    <motion.div
      ref={ref}
      initial={shouldAnimate ? { opacity: 0, x: -14 } : false}
      animate={shouldAnimate ? (inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }) : { opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay: shouldAnimate ? delay : 0 }}
      className="flex min-w-0 items-center gap-4 border-l-2 border-gold-light/30 pl-4 py-3 hover:border-gold-light/65 transition-colors duration-300 cursor-default group"
    >
      <span
        ref={numRef}
        className="font-serif text-gold-light font-bold leading-none shrink-0 tabular-nums"
        style={{ fontSize: 'clamp(1.45rem, 3vw, 1.9rem)', minWidth: '2rem' }}
      >
        0
      </span>
      <span className="font-inter text-cream/55 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-semibold leading-snug group-hover:text-cream/85 transition-colors duration-300">
        {stat.label}
      </span>
    </motion.div>
  )
}

// ─── Mosaic photo cell ────────────────────────────────────────────────────────

type MosaicCell = (typeof DEFAULT_MOSAIC_CELLS)[number]

function MosaicPhoto({
  cell,
  index,
  isReduced,
}: {
  cell:      MosaicCell
  index:     number
  isReduced: boolean
}) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: isReduced ? 1 : 0.97 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{
        duration: 0.75,
        ease: EASE,
        delay: isReduced ? 0 : index * 0.07,
      }}
      className={`relative overflow-hidden rounded-[4px] ${cell.cell}`}
    >
      <motion.div
        whileHover={isReduced ? {} : { scale: 1.065 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative w-full h-full"
      >
        <Image
          src={cell.src}
          alt={cell.label}
          fill
          priority={cell.priority}
          quality={cell.quality}
          className="object-cover object-center"
          sizes={cell.sizes}
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(13,0,0,0.80) 0%, rgba(0,0,0,0.10) 50%, rgba(0,0,0,0) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="absolute bottom-0 inset-x-0 p-3 md:p-4">
          <p
            className="font-serif text-white/85 font-bold tracking-[0.06em] leading-none"
            style={{ fontSize: 'clamp(0.7rem, 1.4vw, 0.875rem)' }}
          >
            {cell.label}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Brotherhood mosaic ───────────────────────────────────────────────────────

function BrotherhoodMosaic({ isReduced, imageOverrides = {}, mosaicLabel = 'Life in the Chapter' }: { isReduced: boolean; imageOverrides?: Record<string, string>; mosaicLabel?: string }) {
  const mosaicCells = DEFAULT_MOSAIC_CELLS.map(c => imageOverrides[c.id] ? { ...c, src: imageOverrides[c.id] } : c)
  const headerRef = useRef<HTMLDivElement>(null)
  const inView    = useInView(headerRef, { once: true, margin: '-20px' })

  return (
    <div>
      <div className="max-w-7xl mx-auto px-6 md:px-10 pb-8">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease: EASE }}
          className="flex items-center gap-3"
        >
          <div className="w-5 h-px bg-gold-light/50" aria-hidden="true" />
          <p className="font-inter text-[10px] font-semibold tracking-[0.2em] uppercase text-gold-light">
            {mosaicLabel}
          </p>
        </motion.div>
      </div>

      <div className="px-6 md:px-10">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 max-w-7xl mx-auto"
          style={{ gridAutoRows: 'clamp(160px, 22vw, 230px)' }}
        >
          {mosaicCells.map((cell, i) => (
            <MosaicPhoto
              key={cell.id}
              cell={cell}
              index={i}
              isReduced={isReduced}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export default function ChapterImpact({ contentBlocks, imageOverrides }: { contentBlocks?: Record<string, string>; imageOverrides?: Record<string, string> } = {}) {
  const isReduced = useReducedMotion() ?? false
  const isTouch = useIsCoarsePointer()

  const chapterStats: StatItem[] = CHAPTER_STATS.map(s => {
    const override = s.key ? contentBlocks?.[s.key] : undefined
    return override ? { ...s, value: parseFloat(override) || s.value } : s
  })

  let campusStats: StatItem[] = CAMPUS_STATS
  if (contentBlocks?.['campus_stats']) {
    try {
      const parsed = typeof contentBlocks['campus_stats'] === 'string'
        ? JSON.parse(contentBlocks['campus_stats'])
        : contentBlocks['campus_stats']
      if (Array.isArray(parsed) && parsed.length > 0) campusStats = parsed
    } catch {}
  }

  return (
    <section
      id="impact"
      aria-labelledby="impact-heading"
      className="relative bg-crimson overflow-hidden"
    >
      {/* Ghost watermark */}
      <span
        className="pointer-events-none select-none absolute top-16 -right-10 font-serif font-bold uppercase leading-none"
        style={{ fontSize: 'clamp(8rem, 22vw, 20rem)', color: 'rgba(255,248,247,0.04)' }}
        aria-hidden="true"
      >
        ΣΧ
      </span>

      {/* ── Intro + Stats ── */}
      <div className="relative max-w-7xl mx-auto px-6 md:px-10">

        <div className="pt-20 md:pt-28 pb-14 md:pb-20">
          <SectionIntro
            eyebrow={contentBlocks?.['impact_eyebrow']    || 'Eta Upsilon Chapter · Texas A&M'}
            heading={contentBlocks?.['impact_heading']    || 'Brothers Beyond the Chapter'}
            subheading={contentBlocks?.['impact_subheading'] || 'Leaders in business, service, academics, and campus involvement.'}
          />
        </div>

        <div className="pb-14 md:pb-20">
          <BlockLabel label={contentBlocks?.['impact_stats_label'] || 'Chapter Statistics'} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
            {chapterStats.map((stat, i) => (
              <ImpactCard
                key={stat.label}
                stat={stat}
                delay={i * 0.08}
                isReduced={isReduced}
              />
            ))}
          </div>
        </div>

        {/* Hairline divider */}
        <div className="w-full h-px bg-[#e2bfb9]/15 mb-14 md:mb-20" aria-hidden="true" />

        <div className="pb-20 md:pb-28">
          <BlockLabel label={contentBlocks?.['impact_campus_label'] || 'Campus Involvement'} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-1">
            {campusStats.map((stat, i) => (
              <CampusTile
                key={stat.label}
                stat={stat}
                delay={i * 0.055}
                isReduced={isReduced}
                isTouch={isTouch}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Brotherhood Mosaic ── */}
      <div className="pb-20 md:pb-28">
        <BrotherhoodMosaic isReduced={isReduced} imageOverrides={imageOverrides} mosaicLabel={contentBlocks?.['impact_mosaic_label'] || 'Life in the Chapter'} />
      </div>
    </section>
  )
}

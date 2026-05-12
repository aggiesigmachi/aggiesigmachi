'use client'

/*
  HouseCampaign — "The Next 50 Years"
  ─────────────────────────────────────────────────────────────────────────────
  Section 1 — AerialHero     Full-screen video hero with campaign headline.
  Section 2 — VisionCards    3 glass cards: Brotherhood / Leadership / Legacy.
  Section 3 — ImageGallery   Bento photo grid using house photos.
  Section 4 — AlumniCTA      Full-bleed dark CTA block.
*/

import { useRef } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import Image from 'next/image'
import CTAButton from '@/components/CTAButton'

// ─── Shared constants ─────────────────────────────────────────────────────────

const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94]
const TILT_SPRING = { stiffness: 260, damping: 28 }

// ─── Shared hook ──────────────────────────────────────────────────────────────

function useTilt(maxDeg = 7) {
  const mx      = useMotionValue(0)
  const my      = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [maxDeg, -maxDeg]), TILT_SPRING)
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-maxDeg, maxDeg]), TILT_SPRING)
  return {
    rotateX, rotateY,
    onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
      const r = e.currentTarget.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    onMouseLeave() { mx.set(0); my.set(0) },
  }
}

// ─── Section 1 — Aerial Hero ──────────────────────────────────────────────────

function AerialHero({ years, subheading, body, eyebrow, videoSrc }: { years: string; subheading?: string; body?: string; eyebrow?: string; videoSrc?: string }) {
  return (
    <div className="relative min-h-screen min-h-[100svh] h-dvh overflow-hidden">
      <video
        autoPlay loop muted playsInline preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
      >
        <source src={videoSrc || '/videos/house-hero.mp4'} type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-[#1a0000]/80 via-[#570000]/45 to-[#1a0000]/75 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/35 pointer-events-none" />

      <div className="relative z-10 h-full flex flex-col items-center justify-center px-5 sm:px-6 pb-20 text-center">
        <p
          className="font-inter font-semibold tracking-[0.22em] sm:tracking-[0.35em] uppercase mb-5 leading-relaxed"
          style={{ fontSize: 'clamp(0.625rem, 2.8vw, 0.6875rem)', color: '#e9c176' }}
        >
          {eyebrow ?? 'The House Campaign · Eta Upsilon Chapter'}
        </p>

        <h1
          className="font-serif font-bold text-white leading-[0.92] mb-6 max-w-4xl break-words"
          style={{ fontSize: 'clamp(2.35rem, 12vw, 6rem)' }}
        >
          The Next
          <br />
          <em style={{ color: '#e9c176', fontStyle: 'normal' }}>{years} Years</em>
        </h1>

        <p
          className="font-inter font-light leading-relaxed max-w-lg mb-3"
          style={{ fontSize: 'clamp(0.98rem, 4vw, 1.125rem)', color: 'rgba(255,248,247,0.82)' }}
        >
          {subheading ?? "This is what we've built in this house. Imagine what we build in the next one."}
        </p>

        <p
          className="font-inter font-light leading-relaxed max-w-xl"
          style={{ fontSize: 'clamp(0.82rem, 3vw, 0.9375rem)', color: 'rgba(255,248,247,0.52)' }}
        >
          {body ?? `For ${years} years, Eta Upsilon has shaped leaders, brothers, and lifelong bonds at Texas A&M. The House Campaign is about more than a building — it is about creating a home for the next generation of Sigma Chi.`}
        </p>
      </div>

      <div
        className="absolute bottom-0 inset-x-0 h-48 pointer-events-none"
        style={{ background: 'linear-gradient(to top, #570000, transparent)' }}
      />
    </div>
  )
}

// ─── Section 2 — Vision Cards ─────────────────────────────────────────────────

function buildVisionCards(brothers: string) {
  return [
  {
    num:   '01',
    title: 'A Home for Brotherhood',
    body:  `${brothers} brothers sharing one roof — a space built for community, daily connection, and the bonds that outlast college and define a lifetime.`,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
           strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    num:   '02',
    title: 'A Space for Leadership',
    body:  'A formal chapter room, structured meeting spaces, and an environment that cultivates the men who go on to lead companies, serve communities, and shape Texas A&M.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
           strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
  },
  {
    num:   '03',
    title: 'A Legacy for the Future',
    body:  "This campaign doesn't just build walls. It builds the foundation for the next 50 years of brotherhood, tradition, and men who carry the Eta Upsilon name forward.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
           strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
]
}

type VisionCardData = { num: string; title: string; body: string; icon: React.ReactNode }

function VisionCard({
  card,
  delay,
  isReduced,
}: {
  card:      VisionCardData
  delay:     number
  isReduced: boolean
}) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const tilt   = useTilt(7)

  return (
    <div ref={ref} style={isReduced ? undefined : { perspective: '800px' }}>
      <motion.div
        initial={{ opacity: 0, y: isReduced ? 0 : 36 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.72, ease: EASE, delay: isReduced ? 0 : delay }}
      >
        <motion.div
          style={{
            rotateX:        isReduced ? 0 : tilt.rotateX,
            rotateY:        isReduced ? 0 : tilt.rotateY,
            transformStyle: isReduced ? 'flat' : 'preserve-3d',
            boxShadow:      '0 4px 24px rgba(0,0,0,0.20)',
          }}
          whileHover={isReduced ? {} : {
            boxShadow:   '0 20px 60px rgba(0,0,0,0.50), 0 8px 24px rgba(201,168,76,0.15)',
            borderColor: 'rgba(226,191,185,0.50)',
          }}
          onMouseMove={isReduced ? undefined : tilt.onMouseMove}
          onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative backdrop-blur-md bg-[#570000]/40 border border-[#e2bfb9]/20 border-t-[2px] border-t-gold-light rounded-[4px] p-7 md:p-8 flex flex-col gap-5 overflow-hidden [@media(hover:none)]:!transform-none cursor-default"
        >
          <div className="pointer-events-none absolute top-0 inset-x-0 h-px"
               style={{ background: 'linear-gradient(90deg, transparent, rgba(233,193,118,0.3), transparent)' }}
               aria-hidden="true" />

          <div className="text-gold-light w-12 h-12 flex items-center justify-center rounded-[4px]"
               style={{ background: 'rgba(233,193,118,0.10)' }}>
            {card.icon}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-inter text-[11px] font-semibold tracking-[0.25em] uppercase text-gold-light">
              {card.num}
            </span>
            <div className="flex-1 h-px" style={{ background: 'rgba(226,191,185,0.15)' }} />
          </div>

          <h3 className="font-serif text-cream font-bold leading-snug tracking-[-0.01em]"
              style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.45rem)' }}>
            {card.title}
          </h3>

          <div className="h-[2px] w-8 -mt-2 bg-gold" aria-hidden="true" />

          <p className="font-inter text-cream/60 text-[14px] md:text-[15px] leading-[1.8]">
            {card.body}
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

function VisionCards({ brothers, heading, bodyText, cardsJson, eyebrow }: { brothers: string; heading?: string; bodyText?: string; cardsJson?: string; eyebrow?: string }) {
  const ref       = useRef<HTMLDivElement>(null)
  const inView    = useInView(ref, { once: true, margin: '-60px' })
  const isReduced = useReducedMotion() ?? false

  let visionCards = buildVisionCards(brothers)
  if (cardsJson) {
    try {
      const parsed = JSON.parse(cardsJson)
      if (Array.isArray(parsed) && parsed.length) visionCards = parsed.map((c: VisionCardData) => ({ ...c, icon: visionCards[0]?.icon }))
    } catch {}
  }

  return (
    <section className="relative bg-crimson overflow-hidden">
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[60vh]"
           style={{ background: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(87,0,0,0.6) 0%, transparent 70%)' }}
           aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-2xl mb-14 md:mb-16"
        >
          <p className="font-inter text-[11px] font-semibold tracking-[0.2em] uppercase text-gold-light mb-5">
            {eyebrow ?? 'The Campaign Vision'}
          </p>
          <h2
            className="font-serif text-cream font-bold leading-[0.92] tracking-[-0.02em] mb-5"
            style={{ fontSize: 'clamp(1.65rem, 5vw, 4rem)' }}
          >
            {heading ?? 'Built for Brotherhood, Designed to Last'}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 0.65, ease: EASE, delay: 0.2 }}
            className="w-10 h-[2px] origin-left bg-gold-light mb-5"
            aria-hidden="true"
          />
          <p className="font-inter text-cream/60 text-base md:text-lg leading-[1.75]">
            {bodyText ?? 'Every space in the new house is designed with purpose — to support the brothers who live there and honor the chapter that came before them.'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          {visionCards.map((card, i) => (
            <VisionCard key={card.num} card={card} delay={i * 0.1} isReduced={isReduced} />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Section 3 — Image Gallery ────────────────────────────────────────────────

interface GalleryCell {
  src: string
  label: string
  cell: string
  priority: boolean
  sizes: string
  quality: number
}

const DEFAULT_GALLERY_CELLS: GalleryCell[] = [
  { src: '/images/house/aerial.png',       label: 'The House',        cell: 'col-span-2 md:row-span-2', priority: true,  sizes: '(max-width: 768px) 100vw, 50vw', quality: 90 },
  { src: '/images/house/great-room.jpg',   label: 'The Great Room',   cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/house/court.jpg',        label: 'Basketball Court', cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/house/chapter-room.png', label: 'Chapter Room',     cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
  { src: '/images/house/ceremony.jpg',     label: 'Ceremony Space',   cell: '',                         priority: false, sizes: '(max-width: 768px) 50vw, 25vw',  quality: 85 },
]

function GalleryPhoto({ cell, index, isReduced }: { cell: GalleryCell; index: number; isReduced: boolean }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: isReduced ? 1 : 0.97 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.75, ease: EASE, delay: isReduced ? 0 : index * 0.07 }}
      className={`relative overflow-hidden rounded-[4px] border border-outline-subtle ${cell.cell}`}
    >
      <motion.div
        whileHover={isReduced ? {} : { scale: 1.06 }}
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
        <div className="pointer-events-none absolute inset-0"
             style={{ background: 'linear-gradient(to top, rgba(13,0,0,0.80) 0%, rgba(0,0,0,0.10) 50%, rgba(0,0,0,0) 100%)' }}
             aria-hidden="true" />
        <div className="absolute bottom-0 inset-x-0 p-3 md:p-4">
          <p className="font-serif text-white/85 font-bold tracking-[0.06em] leading-none"
             style={{ fontSize: 'clamp(0.7rem, 1.4vw, 0.875rem)' }}>
            {cell.label}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

function ImageGallery({ cells, label }: { cells: GalleryCell[]; label?: string }) {
  const ref       = useRef<HTMLDivElement>(null)
  const inView    = useInView(ref, { once: true, margin: '-60px' })
  const isReduced = useReducedMotion() ?? false

  return (
    <section className="bg-cream overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-20 md:pt-24 pb-6 md:pb-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-5 h-px bg-gold" aria-hidden="true" />
          <p className="font-inter text-[10px] font-semibold tracking-[0.2em] uppercase text-crimson">
            {label ?? 'Inside the House'}
          </p>
        </motion.div>
      </div>

      <div className="px-6 md:px-10 pb-20 md:pb-24">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 max-w-7xl mx-auto"
          style={{ gridAutoRows: 'clamp(160px, 22vw, 230px)' }}
        >
          {cells.map((cell, i) => (
            <GalleryPhoto key={cell.src} cell={cell} index={i} isReduced={isReduced} />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Section 4 — Alumni CTA ───────────────────────────────────────────────────

function AlumniCTA({ heading, body, primaryLabel, secondaryLabel, eyebrow }: { heading?: string; body?: string; primaryLabel?: string; secondaryLabel?: string; eyebrow?: string }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  const container = {
    hidden: {},
    show:   { transition: { staggerChildren: 0.1 } },
  }
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
  }

  return (
    <section className="relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0a0000 0%, #1a0000 100%)' }}>
      <div className="pointer-events-none absolute inset-0"
           style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(87,0,0,0.55) 0%, transparent 70%)' }}
           aria-hidden="true" />

      <span className="pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif font-bold leading-none"
            style={{ fontSize: 'clamp(12rem, 35vw, 28rem)', color: 'rgba(255,248,247,0.03)' }}
            aria-hidden="true">
        ΣΧ
      </span>

      <div className="relative max-w-4xl mx-auto px-6 md:px-10 py-24 md:py-32 text-center">
        <motion.div
          ref={ref}
          variants={container}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
          className="flex flex-col items-center gap-6"
        >
          <motion.p variants={fadeUp}
                    className="font-inter text-[11px] font-semibold tracking-[0.2em] uppercase text-gold-light/70">
            {eyebrow ?? 'Alumni Leadership · Eta Upsilon'}
          </motion.p>

          <motion.h2
            variants={fadeUp}
            id="campaign-cta-heading"
            className="font-serif text-cream font-bold leading-[0.92] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}
          >
            {heading ?? 'Help Build the Future of Eta Upsilon'}
          </motion.h2>

          <motion.div
            variants={{
              hidden: { scaleX: 0, opacity: 0 },
              show:   { scaleX: 1, opacity: 1, transition: { duration: 0.65, ease: EASE } },
            }}
            className="w-12 h-[2px] bg-gold-light"
            aria-hidden="true"
          />

          <motion.p
            variants={fadeUp}
            className="font-inter text-cream/60 text-base md:text-lg leading-[1.75] max-w-xl"
          >
            {body ?? 'Your support invests in the men this chapter produces, the traditions we protect, and the legacy we carry forward.'}
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center gap-4 pt-2"
          >
            <CTAButton label={primaryLabel   ?? 'Support the House Campaign'} href="#campaign" variant="gold" />
            <CTAButton label={secondaryLabel ?? 'Contact Alumni Leadership'}  href="/contact"  variant="ghost" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export default function HouseCampaign({ imageOverrides = {}, contentBlocks = {} }: { imageOverrides?: Record<string, string>; contentBlocks?: Record<string, string> }) {
  const PHOTO_LABEL_KEYS = [
    'house_photo_label_aerial',
    'house_photo_label_great_room',
    'house_photo_label_court',
    'house_photo_label_chapter_room',
    'house_photo_label_ceremony',
  ]
  const cells = DEFAULT_GALLERY_CELLS.map((c, i) => {
    const imgKey   = `img_house_${c.label.toLowerCase().replace(/\s+/g, '_')}`
    const labelKey = PHOTO_LABEL_KEYS[i]
    return {
      ...c,
      src:   imageOverrides[imgKey]      || c.src,
      label: contentBlocks[labelKey]     || c.label,
    }
  })

  const years    = contentBlocks['chapter_stat_years']    ?? '50'
  const brothers = contentBlocks['chapter_stat_brothers'] ?? '133'

  return (
    <>
      <AerialHero
        years={years}
        eyebrow={contentBlocks['house_hero_eyebrow']}
        subheading={contentBlocks['house_hero_subheading']}
        body={contentBlocks['house_hero_body']}
        videoSrc={contentBlocks['video_house_hero']}
      />
      <VisionCards
        brothers={brothers}
        eyebrow={contentBlocks['house_vision_eyebrow']}
        heading={contentBlocks['house_vision_heading']}
        bodyText={contentBlocks['house_vision_body']}
        cardsJson={contentBlocks['house_vision_cards']}
      />
      <ImageGallery cells={cells} label={contentBlocks['house_gallery_label']} />
      <AlumniCTA
        eyebrow={contentBlocks['house_cta_eyebrow']}
        heading={contentBlocks['house_cta_heading']}
        body={contentBlocks['house_cta_body']}
        primaryLabel={contentBlocks['house_cta_button_primary']   || undefined}
        secondaryLabel={contentBlocks['house_cta_button_secondary'] || undefined}
      />
    </>
  )
}

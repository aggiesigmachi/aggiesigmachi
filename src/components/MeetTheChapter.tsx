'use client'

/*
  MeetTheChapter — Dimensional Layering layout (UI Pro Max: Dimensional Layering style).

  ── Depth Architecture ──
  Three spatial layers, each with a distinct visual weight:
    Layer 1 (President):  largest card, closest Z, slowest scroll parallax
    Layer 2 (VP Recruit): medium card, middle Z, medium scroll parallax
    Layer 3 (VP Scholar): smaller card, furthest Z, fastest scroll parallax

  This "different speed on scroll" is the perceptual cue for Z-depth — the same
  principle used in parallax photography. No actual 3D positioning is required;
  the speed differential creates the illusion.

  ── Scroll Parallax ──
  useScroll tracks the section's scroll progress [0 → 1].
  useTransform maps that to Y offsets:  Layer 1: [0 → -25px], Layer 2: [0 → -42px], Layer 3: [0 → -60px].
  Disabled entirely when prefers-reduced-motion is set.

  ── 3D Tilt (hover) ──
  Each card wraps in a perspective container (1200px).
  Mouse position is tracked relative to the card, normalized to [-0.5, 0.5].
  useMotionValue → useTransform → useSpring chains provide:
    rotateX: [-0.5, 0.5] → [maxDeg, -maxDeg]
    rotateY: [-0.5, 0.5] → [-maxDeg, maxDeg]
  useSpring (stiffness: 260, damping: 28) makes the tilt feel weighted,
  not snappy — it eases back to flat when the mouse leaves.
  transformStyle: 'preserve-3d' ensures the card surface actually tilts in 3D space.

  ── Shadow Elevation System (UI Pro Max: Dimensional Layering) ──
  4 levels, crimson-tinted (DESIGN.md: "ambient shadow with Crimson tint"):
    Rest:   0 2px 8px rgba(87,0,0,0.05)   — barely lifted
    Float:  0 8px 24px rgba(87,0,0,0.09)  — featured card default
    Hover:  0 20px 52px rgba(87,0,0,0.14) — whileHover target
    Active: (reserved for future interactive state)

  ── Asymmetric Composition ──
  Desktop: 5-column grid. Card 1 spans 3 cols (60%). Cards 2+3 stack in 2 cols (40%).
  The right column has pt-20 offset — creates the "staircase depth" without absolute positioning.
  Mobile: single column, stacked.

  ── Reduced Motion ──
  useReducedMotion() → disables parallax Y transforms, disables tilt.
  Reveal animation (opacity fade) still plays — it's subtle enough to keep.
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
// useTransform kept for useTilt hook
import Image from 'next/image'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Member {
  id: string
  name: string
  role: string
  bio: string
  image?: string
  major?: string
  hometown?: string
}

// ─── Data (swap for CMS / API fetch via props later) ─────────────────────────

const MEMBERS: Member[] = [
  {
    id: '01',
    name: 'James Whitfield',
    role: 'Chapter President',
    bio: 'A senior in Political Science, James leads Eta Upsilon with a steady commitment to the values at the heart of Sigma Chi. Under his leadership the chapter earned national recognition for scholarship and service.',
    major: 'Political Science',
    hometown: 'Houston, TX',
  },
  {
    id: '02',
    name: 'Carter Sullivan',
    role: 'VP of Recruitment',
    bio: 'Carter is dedicated to building a brotherhood of men who exemplify character and excellence. His vision for recruitment finds individuals who carry the legacy of Sigma Chi forward at Texas A&M.',
    major: 'Business Administration',
    hometown: 'Dallas, TX',
  },
  {
    id: '03',
    name: 'Marcus Reid',
    role: 'VP of Scholarship',
    bio: 'With a chapter GPA of 3.41, Marcus ensures academic excellence remains central. His tutoring programs have driven the chapter to the top tier of the interfraternity council.',
    major: 'Finance',
    hometown: 'Austin, TX',
  },
]

// ─── Shared constants ─────────────────────────────────────────────────────────

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]
const TILT_SPRING = { stiffness: 260, damping: 28 }

// Elevation shadows — crimson ambient tint (DESIGN.md Level 2)
const SHADOW_REST  = '0 2px 8px rgba(87,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)'
const SHADOW_FLOAT = '0 8px 28px rgba(87,0,0,0.09), 0 12px 32px rgba(0,0,0,0.06)'
const SHADOW_HOVER = '0 20px 52px rgba(87,0,0,0.14), 0 24px 56px rgba(0,0,0,0.09)'

// ─── 3D tilt hook ─────────────────────────────────────────────────────────────

function useTilt(maxDeg = 7) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  // [-0.5, 0.5] mouse position → rotation degrees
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
    onMouseLeave() {
      mx.set(0)
      my.set(0)
    },
  }
}

// ─── Portrait ─────────────────────────────────────────────────────────────────

function Portrait({ member, size }: { member: Member; size: 'lg' | 'sm' }) {
  if (member.image) {
    return (
      <div className={`relative w-full aspect-square overflow-hidden ${size === 'lg' ? '' : ''}`}>
        <Image
          src={member.image}
          alt={`Portrait of ${member.name}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 40vw"
        />
      </div>
    )
  }

  return (
    <div
      className={[
        'relative w-full aspect-square overflow-hidden flex items-center justify-center',
        'bg-gradient-to-br from-surface-container to-surface-highest',
      ].join(' ')}
    >
      {/* Oversized initial watermark */}
      <span
        className="font-serif font-bold text-crimson select-none pointer-events-none opacity-[0.07] absolute"
        style={{
          fontSize: size === 'lg' ? 'clamp(10rem, 18vw, 16rem)' : 'clamp(6rem, 10vw, 10rem)',
          lineHeight: 1,
        }}
        aria-hidden="true"
      >
        {member.name.charAt(0)}
      </span>
      {/* Role tag at portrait bottom */}
      <div className="absolute bottom-0 inset-x-0 px-5 py-3 bg-gradient-to-t from-surface-highest/90 to-transparent">
        <p className="font-inter text-[10px] font-semibold tracking-[0.15em] uppercase text-crimson">
          {member.role}
        </p>
      </div>
    </div>
  )
}

// ─── Member card ──────────────────────────────────────────────────────────────

interface CardProps {
  member: Member
  order: number
  size: 'lg' | 'sm'
  delay: number
  isReduced: boolean
}

function MemberCard({ member, order, size, delay, isReduced }: CardProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const inView  = useInView(wrapRef, { once: true, margin: '-80px' })
  const tilt    = useTilt(size === 'lg' ? 5 : 7)
  const isLg    = size === 'lg'
  const displayOrder = String(order).padStart(2, '0')

  return (
    /*
      Three wrapper layers — each has a distinct responsibility:
        1. wrapRef div:      inView trigger, perspective container
        2. Outer motion.div: scroll parallax Y (MotionValue, bypasses re-render)
        3. Inner motion.div: scroll reveal (initial/animate) + 3D tilt (style) + hover (whileHover)
      Separating parallax onto its own wrapper avoids a `y` conflict between
      the scroll MotionValue and the animate `y` from the reveal.
    */
    <div ref={wrapRef} style={isReduced ? undefined : { perspective: '1200px' }}>
      <motion.div
          initial={{ opacity: 0, y: isLg ? 40 : 56 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: 0.8,
            ease: EASE,
            delay,
            scale: { duration: 0.3, ease: 'easeOut' },
            boxShadow: { duration: 0.35, ease: 'easeOut' },
          }}
          style={{
            rotateX: isReduced ? 0 : tilt.rotateX,
            rotateY: isReduced ? 0 : tilt.rotateY,
            transformStyle: isReduced ? 'flat' : 'preserve-3d',
            boxShadow: isLg ? SHADOW_FLOAT : SHADOW_REST,
          }}
          whileHover={isReduced ? {} : {
            scale: 1.02,
            boxShadow: SHADOW_HOVER,
          }}
          onMouseMove={isReduced ? undefined : tilt.onMouseMove}
          onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
          className="bg-white border border-outline-subtle border-t-[2px] border-t-gold rounded-[4px] overflow-hidden cursor-default [@media(hover:none)]:!transform-none"
        >
          <Portrait member={member} size={size} />

          <div className={isLg ? 'px-6 py-6' : 'px-5 py-5'}>

            {/* ID + role — inline, editorial watermark style */}
            <div className="flex items-baseline gap-2.5 mb-1 min-w-0">
              <span
                className="shrink-0 font-serif font-bold text-crimson leading-none select-none opacity-[0.13] tabular-nums whitespace-nowrap"
                style={{ fontSize: isLg ? '2.6rem' : '1.9rem' }}
                aria-hidden="true"
              >
                {displayOrder}
              </span>
              <p className="font-inter text-[10px] font-semibold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-crimson leading-snug">
                {member.role}
              </p>
            </div>

            {/* Name */}
            <h3
              className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em] mb-3"
              style={{ fontSize: isLg ? 'clamp(1.75rem, 2.5vw, 2.4rem)' : 'clamp(1.35rem, 2vw, 1.7rem)' }}
            >
              {member.name}
            </h3>

            {/* Major · Hometown — shown on every card */}
            {(member.major || member.hometown) && (
              <p className="font-inter text-ink-muted/70 text-[12px] mb-1">
                {[member.major, member.hometown].filter(Boolean).join(' · ')}
              </p>
            )}

            {/* Gold hairline */}
            <div className="w-8 h-[2px] bg-gold mb-4" aria-hidden="true" />

            {/* Bio */}
            <p className={`font-inter text-ink-muted leading-[1.75] ${isLg ? 'text-[14px]' : 'text-[13px]'}`}>
              {member.bio}
            </p>
          </div>
        </motion.div>
    </div>
  )
}

// ─── Floating composition ────────────────────────────────────────────────────

function FloatingComposition({ members }: { members: Member[] }) {
  const isReduced = useReducedMotion() ?? false

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 items-start">
        {members.map((member, i) => (
          <MemberCard
            key={member.id ?? `${member.name}-${i}`}
            member={member}
            order={i + 1}
            size="sm"
            delay={i * 0.14}
            isReduced={isReduced}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ eyebrow, heading, body }: { eyebrow: string; heading: string; body: string }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE }}
      className="pt-20 md:pt-32 pb-12 md:pb-20 max-w-2xl"
    >
      <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-4">
        {eyebrow}
      </p>
      <h2
        id="meet-chapter-heading"
        className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em] mb-5"
        style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
      >
        {heading}
      </h2>
      <p className="font-inter text-ink-muted text-base md:text-lg leading-[1.65]">
        {body}
      </p>
    </motion.div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function MeetTheChapter({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  let members = MEMBERS
  if (contentBlocks['meet_the_chapter_members']) {
    try {
      const parsed = JSON.parse(contentBlocks['meet_the_chapter_members'])
      if (Array.isArray(parsed) && parsed.length > 0) members = parsed
    } catch {}
  }

  return (
    <section
      id="brothers"
      aria-labelledby="meet-chapter-heading"
      className="bg-cream overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader
          eyebrow={contentBlocks['meet_chapter_eyebrow'] || 'Eta Upsilon Chapter · Texas A&M'}
          heading={contentBlocks['meet_chapter_heading'] || 'Meet the Chapter'}
          body={contentBlocks['meet_chapter_body']    || 'Sigma Chi at Texas A&M is more than a fraternity — it is a brotherhood of individuals who challenge each other to lead, serve, and grow. These are the men who define our chapter.'}
        />
        <FloatingComposition members={members} />
      </div>
      <div className="pb-28 md:pb-36" />
    </section>
  )
}

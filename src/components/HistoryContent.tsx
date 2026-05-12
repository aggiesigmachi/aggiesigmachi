'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useInView, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { TeamSection } from '@/components/ui/team-section-1'
import type { TeamMember } from '@/components/ui/team-section-1'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

// ─── Founders as TeamMembers ──────────────────────────────────────────────────

const FOUNDERS: TeamMember[] = [
  {
    name:     'Benjamin Piatt Runkle',
    position: 'Courageous in spirit and idealism',
    image:    '/images/founders/runkle.jpg',
  },
  {
    name:     'Thomas Cowan Bell',
    position: 'The qualities of learning',
    image:    '/images/founders/bell.jpg',
  },
  {
    name:     'William Lewis Lockwood',
    position: 'Honest and trustworthy through life',
    image:    '/images/founders/lockwood.jpg',
  },
  {
    name:     'Isaac M. Jordan',
    position: 'Energetic and faithful to every task',
    image:    '/images/founders/jordan.jpg',
  },
  {
    name:     'Daniel William Cooper',
    position: 'Ruler of the spirit',
    image:    '/images/founders/cooper.jpg',
  },
  {
    name:     'Franklin Howard Scobey',
    position: 'Courteous and loyal in his friendship',
    image:    '/images/founders/scobey.jpg',
  },
  {
    name:     'James Parks Caldwell',
    position: 'True to principle',
    image:    '/images/founders/caldwell.jpg',
  },
]

// ─── Reusable fade-up section wrapper ─────────────────────────────────────────

function FadeSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({
  eyebrow,
  heading,
  body,
  id,
  light = false,
  padClass = 'pt-24 md:pt-32 pb-12 md:pb-16',
}: {
  eyebrow: string
  heading: string
  body?: string
  id?: string
  light?: boolean
  padClass?: string
}) {
  return (
    <FadeSection className={`${padClass} max-w-2xl`}>
      <p className={`font-inter text-[11px] font-semibold tracking-[0.15em] uppercase mb-4 ${light ? 'text-gold-light' : 'text-crimson'}`}>
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`font-serif font-bold leading-[0.94] tracking-[-0.02em] mb-5 ${light ? 'text-cream' : 'text-ink'}`}
        style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
      >
        {heading}
      </h2>
      {body && (
        <p className={`font-inter text-base md:text-lg leading-[1.65] ${light ? 'text-cream/70' : 'text-ink-muted'}`}>
          {body}
        </p>
      )}
    </FadeSection>
  )
}

// ─── Founding story beats ─────────────────────────────────────────────────────

const STORY_BEATS = [
  {
    year:     'Autumn 1854',
    headline: 'A vote on principle',
    body:     'Four DKE brothers voted their conscience in a literary society election, refusing to back a fraternity-endorsed candidate. Their chapter declared them disloyal.',
  },
  {
    year:     'February 1855',
    headline: 'An offer met with expulsion',
    body:     'The four extended a dinner invitation to heal the rift. Their estranged brothers arrived with a DKE alumnus who demanded their expulsion. Runkle removed his badge and walked out.',
  },
  {
    year:     'June 28, 1855',
    headline: 'Seven men. One declaration.',
    body:     'Joined by William Lockwood — who had never pledged any fraternity — the expelled brothers announced their new organization on Commencement Day, grounding it in friendship, justice, and learning.',
  },
]

function StoryBeat({
  year,
  headline,
  body,
  index,
  isLast,
}: {
  year: string
  headline: string
  body: string
  index: number
  isLast: boolean
}) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -18 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.14 }}
      className="relative pl-9 pb-6 last:pb-0 cursor-default select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Connector line */}
      {!isLast && (
        <motion.div
          animate={{ opacity: hovered ? 0.45 : 0.15 }}
          className="absolute left-[5px] top-[14px] bottom-0 w-px bg-crimson"
        />
      )}

      {/* Dot */}
      <motion.div
        animate={{
          scale:           hovered ? 1.5 : 1,
          backgroundColor: hovered ? '#775a19' : '#800000',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="absolute left-0 top-[6px] w-[11px] h-[11px] rounded-full ring-[3px] ring-cream"
      />

      {/* Year */}
      <motion.p
        animate={{ opacity: hovered ? 1 : 0.65 }}
        className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-crimson mb-2"
      >
        {year}
      </motion.p>

      {/* Headline */}
      <motion.h3
        animate={{ color: hovered ? '#570000' : '#1a1a1a' }}
        transition={{ duration: 0.25 }}
        className="font-serif font-bold text-[1.3rem] md:text-[1.5rem] leading-[1.2] mb-2.5"
      >
        {headline}
      </motion.h3>

      {/* Body */}
      <motion.p
        animate={{ opacity: hovered ? 1 : 0.6 }}
        transition={{ duration: 0.25 }}
        className="font-inter text-ink-muted text-[14px] leading-[1.78] max-w-[430px]"
      >
        {body}
      </motion.p>
    </motion.div>
  )
}

// ─── Founding quote block ─────────────────────────────────────────────────────

function FoundingQuoteBlock({ imageSrc = '/images/circle-of-hands.jpg', quoteLabel, quoteText, quoteAttr, quoteContext }: { imageSrc?: string; quoteLabel?: string; quoteText?: string; quoteAttr?: string; quoteContext?: string }) {
  const containerRef              = useRef<HTMLDivElement>(null)
  const inView                    = useInView(containerRef, { once: true, margin: '-40px' })
  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
      className="flex flex-col gap-4"
    >
      {/* Full image — aspect ratio matches source (554×400) so nothing is cropped */}
      <div
        className="relative rounded-[4px] overflow-hidden"
        style={{ aspectRatio: '554/400', boxShadow: '0 6px 32px rgba(87,0,0,0.13)' }}
      >
        <Image
          src={imageSrc}
          alt="Brothers of Sigma Chi joined in a circle of hands"
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <p className="absolute bottom-3 right-4 font-inter text-[13px] font-semibold tracking-[0.08em] uppercase text-white select-none">
          Sigma Chi Founding
        </p>
      </div>

      {/* Quote */}
      <div
        className="bg-white border border-outline-subtle border-l-[3px] border-l-crimson rounded-[4px] p-5 md:p-7"
        style={{ boxShadow: '0 4px 24px rgba(87,0,0,0.07)' }}
      >
        <p className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-crimson mb-4">
          {quoteLabel ?? 'The Moment It Began'}
        </p>
        <blockquote className="font-serif text-ink text-[1.5rem] md:text-[1.7rem] leading-[1.32] tracking-[-0.01em] mb-3">
          &ldquo;{quoteText ?? "I didn't join this fraternity to be anyone's tool."}&rdquo;
        </blockquote>
        <p className="font-inter text-ink-muted text-[13px] mb-4">
          {quoteAttr ?? '— Benjamin Piatt Runkle, February 1855'}
        </p>
        <div className="w-10 h-[2px] bg-gold mb-4" aria-hidden="true" />
        <p className="font-inter text-ink-muted text-[14px] leading-[1.72]">
          {quoteContext ?? 'The expulsion became a founding. Six men chose to build something new — a fraternity where character, not politics, determines membership.'}
        </p>
      </div>
    </motion.div>
  )
}

// ─── Founding section ─────────────────────────────────────────────────────────

interface StoryBeat { year: string; headline: string; body: string }

function FoundingSection({ foundingPhotoSrc, eyebrow, heading, quoteLabel, quoteText, quoteAttr, quoteContext, storyBeats }: { foundingPhotoSrc?: string; eyebrow?: string; heading?: string; quoteLabel?: string; quoteText?: string; quoteAttr?: string; quoteContext?: string; storyBeats?: StoryBeat[] }) {
  const beats = (storyBeats && storyBeats.length > 0) ? storyBeats : STORY_BEATS
  return (
    <section aria-labelledby="founding-heading" className="bg-cream">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 pt-10 pb-10 md:pb-14 items-start">

          {/* Left: inline header + story beats */}
          <div>
            <FadeSection className="pb-7">
              <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-4">
                {eyebrow ?? 'June 28, 1855 · Oxford, Ohio'}
              </p>
              <h2
                id="founding-heading"
                className="font-serif font-bold leading-[0.94] tracking-[-0.02em] text-ink"
                style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
              >
                {heading ?? 'A Fraternity Born from Principle'}
              </h2>
            </FadeSection>
            <div className="flex flex-col">
              {beats.map((beat, i) => (
                <StoryBeat
                  key={beat.year}
                  {...beat}
                  index={i}
                  isLast={i === beats.length - 1}
                />
              ))}
            </div>
          </div>

          {/* Right: image + quote */}
          <FoundingQuoteBlock imageSrc={foundingPhotoSrc} quoteLabel={quoteLabel} quoteText={quoteText} quoteAttr={quoteAttr} quoteContext={quoteContext} />
        </div>
      </div>
    </section>
  )
}

// ─── In Hoc Signo Vinces ──────────────────────────────────────────────────────

const PILLARS = [
  { label: 'Friendship', body: 'The bond that holds brothers through every challenge.' },
  { label: 'Justice',    body: 'Merit over politics — the principle that started it all.' },
  { label: 'Learning',   body: 'The pursuit that elevates the individual and the chapter.' },
]

const pillarContainer = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
}
const pillarItem = {
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] as [number,number,number,number] } },
}

function PillarCard({ label, body }: { label: string; body: string }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      variants={pillarItem}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="cursor-default"
    >
      {/* Line — scaleX via variants, thickness/glow via CSS transition */}
      <motion.div
        variants={{
          hidden: { scaleX: 0 },
          show:   { scaleX: 1, transition: { duration: 0.5, ease: [0.25,0.46,0.45,0.94] as [number,number,number,number], delay: 0.1 } },
        }}
        className="mb-5 origin-left rounded-full"
        style={{
          height:          hovered ? '4px'                               : '2px',
          backgroundColor: '#e9c176',
          boxShadow:       hovered ? '0 0 14px rgba(233,193,118,0.7)'   : 'none',
          transition:      'height 0.25s ease, box-shadow 0.25s ease',
        }}
        aria-hidden="true"
      />
      {/* Label */}
      <motion.p
        animate={{
          color:      hovered ? '#ffffff'                     : '#e9c176',
          textShadow: hovered ? '0 0 12px rgba(233,193,118,0.5)' : 'none',
        }}
        transition={{ duration: 0.2 }}
        className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase mb-2"
      >
        {label}
      </motion.p>
      <p className="font-inter text-cream/65 text-[14px] leading-[1.7]">{body}</p>
    </motion.div>
  )
}

function MottoSection({ crestSrc = '/images/sigma-chi-crest.png', eyebrow, translation, context, pillars }: { crestSrc?: string; eyebrow?: string; translation?: string; context?: string; pillars?: typeof PILLARS }) {
  const displayPillars = (pillars && pillars.length) ? pillars : PILLARS
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section aria-labelledby="motto-heading" className="bg-crimson">
      <div ref={ref} className="max-w-7xl mx-auto px-6 md:px-10 pt-20 md:pt-28 pb-12 md:pb-16">

        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-8"
        >
          {eyebrow ?? 'The Motto · The Symbol'}
        </motion.p>

        {/* Motto lines + image side by side */}
        <div className="flex items-center gap-16 md:gap-24 mb-8">
          <div>
            <div className="overflow-hidden mb-1">
              <motion.h2
                id="motto-heading"
                initial={{ y: '100%' }}
                animate={inView ? { y: 0 } : {}}
                transition={{ duration: 0.85, ease: EASE }}
                className="font-serif text-cream font-bold italic leading-[0.88] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(3.2rem, 7.5vw, 6.5rem)' }}
              >
                In Hoc
              </motion.h2>
            </div>
            <div className="overflow-hidden pb-8">
              <motion.p
                initial={{ y: '100%' }}
                animate={inView ? { y: 0 } : {}}
                transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
                className="font-serif text-cream font-bold italic leading-[0.88] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(3.2rem, 7.5vw, 6.5rem)' }}
              >
                Signo Vinces
              </motion.p>
            </div>
          </div>

          {/* Sigma Chi crest — to the right of motto with space */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={inView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
            className="relative shrink-0 w-28 md:w-36"
            style={{ aspectRatio: '250/339' }}
          >
            <Image
              src={crestSrc}
              alt="Sigma Chi crest"
              fill
              className="object-contain"
              style={{ filter: 'drop-shadow(0 0 24px rgba(233,193,118,0.25))' }}
            />
          </motion.div>
        </div>

        {/* Translation */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
          className="font-inter text-cream/40 text-[12px] tracking-[0.18em] uppercase mb-12"
        >
          {translation ?? 'In This Sign You Shall Conquer'}
        </motion.p>

        {/* Animated divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
          className="h-px bg-crimson-container mb-12 origin-left"
          aria-hidden="true"
        />

        {/* Context — one paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
          className="font-inter text-cream/55 text-[15px] leading-[1.72] max-w-2xl mb-14"
        >
          {context ?? 'Constantine marched under this banner at Milvian Bridge in 312 A.D. Runkle chose it for the same reason — conviction, not power, carries men through adversity. He built the White Cross badge with that symbolism at its center.'}
        </motion.p>

        {/* Three pillars — staggered */}
        <motion.div
          variants={pillarContainer}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12"
        >
          {displayPillars.map(({ label, body }) => (
            <PillarCard key={label} label={label} body={body} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Growth & Legacy ──────────────────────────────────────────────────────────

const TIMELINE_EVENTS = [
  {
    year:   '1855',
    event:  'Founding',
    detail: 'Seven men publicly announce Sigma Chi at Miami University in Oxford, Ohio, on June 28 — built on friendship, justice, and learning.',
  },
  {
    year:   '1856',
    event:  'Renamed Sigma Chi',
    detail: 'After the theft of the fraternity\'s founding documents, the organization formally adopts the name Sigma Chi.',
  },
  {
    year:   '1864',
    event:  'The Constantine Chapter',
    detail: 'Harry St. John Dixon founds a chapter within the Confederate Army to preserve fraternal bonds during the Civil War — a testament to the brotherhood\'s resilience.',
  },
  {
    year:   '1876',
    event:  'The Purdue Case',
    detail: 'Member Thomas P. Hawley successfully challenges an anti-fraternity admission policy at Purdue, establishing legal recognition of fraternity rights on campus.',
  },
  {
    year:   '1900',
    event:  'National Reach',
    detail: 'Sigma Chi has installed 74 chapters across the United States, with 58 remaining active — cementing its place as one of the nation\'s leading fraternities.',
  },
  {
    year:   '1922',
    event:  'International Expansion',
    detail: 'The Beta Omega chapter is installed at the University of Toronto, making Sigma Chi an international fraternity for the first time.',
  },
  {
    year:   '1939',
    event:  'Sigma Chi Foundation',
    detail: 'The Sigma Chi Foundation is incorporated in Colorado to support educational endowments, scholarships, and leadership programs for brothers nationwide.',
  },
  {
    year:   '1971',
    event:  'Open Membership',
    detail: 'Sigma Chi eliminates its racial membership restriction, fulfilling the founding promise that character — not background — determines membership.',
  },
  {
    year:   '1976',
    event:  'Eta Upsilon Founded',
    detail: 'The Eta Upsilon Chapter is chartered at Texas A&M University on February 21, bringing the Sigma Chi tradition to College Station.',
  },
  {
    year:   'Today',
    event:  '380,000+ Brothers Strong',
    detail: '244 active undergraduate chapters and over 380,000 initiated members across North America — still guided by the same values seven men chose in 1855.',
  },
]

// ─── Shared event card ───────────────────────────────────────────────────────

function EventCard({ event, detail, floatUp }: { event: string; detail: string; floatUp: boolean }) {
  return (
    <motion.div
      whileHover={{
        y: floatUp ? -6 : 6,
        transition: { type: 'spring', stiffness: 400, damping: 28 },
      }}
      className="rounded-[4px] p-4 cursor-default border border-white/10 hover:border-gold-light/35 bg-white/[0.06] hover:bg-white/[0.11] backdrop-blur-sm transition-colors duration-200"
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 10px 40px rgba(0,0,0,0.50)' }}
      onMouseLeave={e =>  { (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}
    >
      <p className="font-serif text-cream font-bold text-[14px] leading-snug mb-1.5">{event}</p>
      <p className="font-inter text-cream/60 text-[12px] leading-[1.65]">{detail}</p>
    </motion.div>
  )
}

// ─── Mobile: vertical stacked list (< md) ────────────────────────────────────

function MobileTimeline({ events }: { events: typeof TIMELINE_EVENTS }) {
  return (
    <div className="relative px-6 pb-16">
      {/* Continuous line behind dots */}
      <div
        className="absolute top-[22px] bottom-16 w-px bg-white/15"
        style={{ left: 'calc(1.5rem + 5px)' }}
        aria-hidden="true"
      />
      {events.map((item, i) => (
        <motion.div
          key={item.year}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.45, ease: EASE, delay: i * 0.04 }}
          className="flex gap-4 mb-7"
        >
          {/* Dot */}
          <div className="shrink-0 pt-[18px]">
            <div className="w-[11px] h-[11px] rounded-full bg-gold-light ring-[3px] ring-ink z-10" />
          </div>
          {/* Content */}
          <div className="flex-1">
            <p className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-gold-light mb-0.5">{item.year}</p>
            <p className="font-serif text-cream font-bold text-[15px] leading-snug mb-1">{item.event}</p>
            <p className="font-inter text-cream/60 text-[13px] leading-[1.7]">{item.detail}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Desktop: scroll-pinned horizontal timeline (≥ md) ───────────────────────
//
//  Architecture:
//    outer div (ref=sectionRef)  — tall, height = travelDistance + 100vh
//      sticky div (top-0 h-screen) — pinned viewport, overflow-hidden
//        motion.div (ref=trackRef, style={x}) — the translating track
//          [event columns]
//
//  Scroll math:
//    travelDistance = trackRef.scrollWidth − window.innerWidth
//    scrollYProgress (0→1) maps to x (0 → −travelDistance)
//    ResizeObserver keeps travelDistance current on any layout change

function DesktopTimeline({ events, stats }: { events: typeof TIMELINE_EVENTS; stats: typeof STATS }) {
  const sectionRef           = useRef<HTMLDivElement>(null)
  const trackRef             = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [travelDistance, setTravelDistance] = useState(3200)

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return
      setTravelDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    return () => ro.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  const rawX    = useTransform(scrollYProgress, (v: number) => -v * travelDistance)
  const springX = useSpring(rawX, { stiffness: 80, damping: 20, restDelta: 0.5 })
  const x       = prefersReducedMotion ? rawX : springX

  // Reduced slot so columns fit in the space below the stats row.
  // Column height = SLOT*2 + 12px dot. Line at top = SLOT + 6px.
  const SLOT = 178

  return (
    <div
      ref={sectionRef}
      style={{ height: `calc(${travelDistance}px + 100vh)` }}
      className="relative"
    >
      {/* Sticky viewport — flex-col: stats on top, track fills the rest */}
      <div className="sticky top-0 overflow-hidden flex flex-col bg-ink pt-5 md:pt-6">

        {/* ── Stats row ── */}
        <div className="flex-none px-[8vw] pb-3">
          <div className="grid grid-cols-4 gap-4">
            {stats.map(({ value, label }, i) => (
              <StatCard key={label} value={value} label={label} index={i} />
            ))}
          </div>
        </div>

        {/* ── Timeline track area ── */}
        <div className="overflow-hidden flex items-center py-6 pb-4">
          <motion.div
            ref={trackRef}
            style={{ x, willChange: 'transform' }}
            className="relative flex items-center px-[8vw] gap-0"
          >
            {/* Horizontal line */}
            <div
              className="absolute inset-x-0 h-px bg-white/15 pointer-events-none"
              style={{ top: SLOT + 6 }}
              aria-hidden="true"
            />

            {events.map((item, i) => {
              const isAbove = i % 2 === 0
              return (
                <div key={item.year} className="group flex flex-col items-center shrink-0 w-[260px] px-3">
                  <div className="w-full flex flex-col justify-end pb-3" style={{ height: SLOT }}>
                    {isAbove
                      ? <EventCard event={item.event} detail={item.detail} floatUp={false} />
                      : <p className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-gold-light text-center pb-1">{item.year}</p>
                    }
                  </div>

                  <div className="relative z-10 w-3 h-3 rounded-full bg-gold-light group-hover:bg-[#800000] ring-[3px] ring-ink shrink-0 transition-colors duration-200" />

                  <div className="w-full flex flex-col justify-start pt-3" style={{ height: SLOT }}>
                    {!isAbove
                      ? <EventCard event={item.event} detail={item.detail} floatUp />
                      : <p className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-gold-light text-center pt-1">{item.year}</p>
                    }
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>

        {/* ── Scroll hint ── */}
        <motion.div
          style={{ opacity: useTransform(scrollYProgress, [0, 0.05], [1, 0]) }}
          className="flex flex-col items-center gap-2 pb-4 pointer-events-none"
          aria-hidden="true"
        >
          <span className="font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-cream/30">
            Scroll to explore
          </span>
          <div className="scroll-nudge w-8 h-px bg-white/20" />
        </motion.div>

      </div>
    </div>
  )
}

// ─── Stats data (shared between mobile and desktop) ──────────────────────────

const STATS = [
  { value: '1855',  label: 'Year Founded'         },
  { value: '244',   label: 'Active Chapters'      },
  { value: '380K+', label: 'Initiated Members'    },
  { value: '170+',  label: 'Years of Brotherhood' },
]

// ─── Tilt stat card ───────────────────────────────────────────────────────────

function StatCard({ value, label, index }: { value: string; label: string; index: number }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const SPRING = { stiffness: 260, damping: 28 }
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), SPRING)
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]),  SPRING)

  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.08 }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', boxShadow: '0 4px 24px rgba(0,0,0,0.30)' }}
        onMouseMove={e => {
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width  - 0.5)
          my.set((e.clientY - r.top)  / r.height - 0.5)
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 52px rgba(0,0,0,0.55)' }}
        onMouseLeave={e => { mx.set(0); my.set(0); (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 24px rgba(0,0,0,0.30)' }}
        whileHover={{ scale: 1.04 }}
        transition={{ scale: { type: 'spring', stiffness: 300, damping: 24 } }}
        className="bg-white/[0.06] border border-white/10 hover:border-gold-light/25 rounded-[4px] p-6 md:p-8 text-center backdrop-blur-sm cursor-default [@media(hover:none)]:!transform-none"
      >
        <p className="font-serif text-gold-light font-bold text-3xl md:text-4xl mb-2 tracking-[-0.02em]">{value}</p>
        <p className="font-inter text-cream/50 text-[12px] font-semibold tracking-[0.12em] uppercase">{label}</p>
      </motion.div>
    </motion.div>
  )
}

// ─── Growth & Legacy section ──────────────────────────────────────────────────

function LegacySection({ legacyEyebrow, legacyHeading, legacyBody, timelineEvents, legacyStats }: { legacyEyebrow?: string; legacyHeading?: string; legacyBody?: string; timelineEvents?: typeof TIMELINE_EVENTS; legacyStats?: typeof STATS }) {
  const events = timelineEvents && timelineEvents.length ? timelineEvents : TIMELINE_EVENTS
  const stats  = legacyStats   && legacyStats.length   ? legacyStats   : STATS

  // Avoid hydration mismatch: start mobile (SSR safe), flip on client
  const [isMobile, setIsMobile] = useState(true)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <section aria-labelledby="legacy-heading" className="bg-ink">
      {/* Section header — always in normal flow */}
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <SectionHeader
          id="legacy-heading"
          eyebrow={legacyEyebrow ?? 'The Sigma Chi Legacy'}
          heading={legacyHeading ?? 'Built to Last'}
          body={legacyBody ?? 'From a single chapter at Miami University to one of the largest fraternities in North America — 170 years of friendship, justice, and learning.'}
          light
          padClass="pt-12 md:pt-16 pb-6 md:pb-8"
        />
        {/* Stats only shown here on mobile; desktop renders them inside the sticky */}
        {isMobile && (
          <FadeSection className="grid grid-cols-2 gap-4 mb-8">
            {stats.map(({ value, label }, i) => (
              <StatCard key={label} value={value} label={label} index={i} />
            ))}
          </FadeSection>
        )}
      </div>

      {isMobile
        ? <MobileTimeline events={events} />
        : <DesktopTimeline events={events} stats={stats} />
      }
    </section>
  )
}

// ─── Count-up helper ──────────────────────────────────────────────────────────

function CountUp({ to, decimals = 0, duration = 1.6, inView }: {
  to: number
  decimals?: number
  duration?: number
  inView: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!inView) return
    const el = ref.current
    if (!el) return
    let raf: number
    const start = performance.now()
    const tick = (now: number) => {
      const t     = Math.min((now - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - t, 3)
      const v     = to * eased
      el.textContent = decimals > 0 ? v.toFixed(decimals) : String(Math.round(v))
      if (t < 1) raf = requestAnimationFrame(tick)
      else el.textContent = decimals > 0 ? to.toFixed(decimals) : String(to)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration, decimals])
  return <span ref={ref}>{decimals > 0 ? (0).toFixed(decimals) : '0'}</span>
}

// ─── Eta Upsilon section ──────────────────────────────────────────────────────

const chapterCardContainer = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
}
const chapterCardItem = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 280, damping: 26 } },
}

type ChapterStat = { label: string; display?: string; numeric?: number; decimals?: number }

function buildChapterStats(brothers: string, gpa: string, years: string): ChapterStat[] {
  return [
    { label: 'Date Chartered',       display: 'Feb 21, 1976' },
    { label: 'Active Brothers',      numeric: parseFloat(brothers) || 133 },
    { label: 'Chapter GPA',          numeric: parseFloat(gpa) || 3.41, decimals: 2 },
    { label: 'Years of Brotherhood', display: years },
  ]
}

function EtaUpsilonSection({ brothers, gpa, years, body1, body2, logoSrc = '/images/logo.png', eyebrow }: { brothers: string; gpa: string; years: string; body1?: string; body2?: string; logoSrc?: string; eyebrow?: string }) {
  const CHAPTER_STATS = buildChapterStats(brothers, gpa, years)
  const leftRef     = useRef<HTMLDivElement>(null)
  const rightRef    = useRef<HTMLDivElement>(null)
  const leftInView  = useInView(leftRef,  { once: true, margin: '-60px' })
  const rightInView = useInView(rightRef, { once: true, margin: '-60px' })

  return (
    <section aria-labelledby="eta-upsilon-heading" className="bg-surface-low">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

          {/* Left — inline header + condensed text */}
          <motion.div
            ref={leftRef}
            initial={{ opacity: 0, x: -24 }}
            animate={leftInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.75, ease: EASE }}
            className="flex flex-col gap-5"
          >
            <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson">
              {eyebrow ?? 'Eta Upsilon Chapter · Texas A&M University'}
            </p>
            <h2
              id="eta-upsilon-heading"
              className="font-serif font-bold leading-[0.94] tracking-[-0.02em] text-ink"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
            >
              {years} Years at Texas A&M
            </h2>
            <p className="font-inter text-ink-muted text-[15px] leading-[1.8]">
              {body1 ?? 'Chartered on February 21, 1976 from Phi Sigma Chi, Eta Upsilon brought the Sigma Chi tradition to College Station. What began as a small founding class has grown into one of the most recognized chapters on campus.'}
            </p>
            <p className="font-inter text-ink-muted text-[15px] leading-[1.8]">
              {body2 ?? 'Every brother who wears the White Cross at Texas A&M is part of a 170-year chain — men who chose to stand for something and built a brotherhood that lasts a lifetime.'}
            </p>
          </motion.div>

          {/* Right — floating logo + 2×2 stat grid */}
          <div ref={rightRef} className="flex flex-col items-center gap-8">

            {/* Floating logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={rightInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
                className="relative w-36 h-36 md:w-44 md:h-44"
                style={{ filter: 'drop-shadow(0 10px 28px rgba(87,0,0,0.22))' }}
              >
                <Image
                  src={logoSrc}
                  alt="Sigma Chi Eta Upsilon chapter crest"
                  fill
                  className="object-contain rounded-full"
                />
              </motion.div>
            </motion.div>

            {/* Stats — 2×2 grid with count-up */}
            <motion.div
              variants={chapterCardContainer}
              initial="hidden"
              animate={rightInView ? 'show' : 'hidden'}
              className="grid grid-cols-2 gap-3 w-full"
            >
              {CHAPTER_STATS.map(({ label, display, numeric, decimals }) => (
                <motion.div
                  key={label}
                  variants={chapterCardItem}
                  className="flex flex-col bg-white border border-outline-subtle rounded-[4px] px-5 py-4"
                  style={{ boxShadow: '0 2px 8px rgba(87,0,0,0.04)' }}
                >
                  <p className="font-inter text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-muted mb-1">
                    {label}
                  </p>
                  <p className="font-serif text-crimson font-bold text-xl tracking-[-0.01em]">
                    {numeric !== undefined
                      ? <CountUp to={numeric} decimals={decimals ?? 0} inView={rightInView} />
                      : <span>{display}</span>}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

function parseJsonArr<T>(val: string | undefined, fallback: T[]): T[] {
  if (!val) return fallback
  try { const p = JSON.parse(val); return Array.isArray(p) && p.length ? p as T[] : fallback } catch { return fallback }
}

export default function HistoryContent({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  const brothers = contentBlocks['chapter_stat_brothers'] ?? '133'
  const gpa      = contentBlocks['chapter_stat_gpa']      ?? '3.41'
  const years    = contentBlocks['chapter_stat_years']    ?? '50'

  const founders       = parseJsonArr<TeamMember>(contentBlocks['history_founders'],        FOUNDERS)
  const timelineEvents = parseJsonArr<typeof TIMELINE_EVENTS[0]>(contentBlocks['history_timeline_events'], TIMELINE_EVENTS)
  const legacyStats    = parseJsonArr<typeof STATS[0]>(contentBlocks['history_legacy_stats'], STATS)
  const pillars        = parseJsonArr<typeof PILLARS[0]>(contentBlocks['history_pillars'],    PILLARS)

  return (
    <>
      <FoundingSection
        foundingPhotoSrc={contentBlocks['img_history_founding_photo'] || undefined}
        eyebrow={contentBlocks['history_founding_eyebrow'] || undefined}
        heading={contentBlocks['history_founding_heading'] || undefined}
        quoteLabel={contentBlocks['history_quote_label'] || undefined}
        quoteText={contentBlocks['history_quote_text'] || undefined}
        quoteAttr={contentBlocks['history_quote_attr'] || undefined}
        quoteContext={contentBlocks['history_quote_context'] || undefined}
        storyBeats={(() => {
          try {
            const p = JSON.parse(contentBlocks['history_story_beats'] ?? '')
            return Array.isArray(p) && p.length ? p : undefined
          } catch { return undefined }
        })()}
      />
      <TeamSection
        title={contentBlocks['history_team_title'] || 'The Men Who Built It'}
        description={contentBlocks['history_team_description'] || 'The Seven Founders'}
        members={founders}
      />
      <LegacySection
        legacyEyebrow={contentBlocks['history_legacy_eyebrow'] || undefined}
        legacyHeading={contentBlocks['history_legacy_heading'] || undefined}
        legacyBody={contentBlocks['history_legacy_body'] || undefined}
        timelineEvents={timelineEvents}
        legacyStats={legacyStats}
      />
      <MottoSection
        crestSrc={contentBlocks['img_history_crest'] || undefined}
        eyebrow={contentBlocks['history_motto_eyebrow'] || undefined}
        translation={contentBlocks['history_motto_translation'] || undefined}
        context={contentBlocks['history_motto_context'] || undefined}
        pillars={pillars}
      />
      <EtaUpsilonSection
        brothers={brothers} gpa={gpa} years={years}
        eyebrow={contentBlocks['history_eta_eyebrow'] || undefined}
        body1={contentBlocks['history_eta_body1'] || undefined}
        body2={contentBlocks['history_eta_body2'] || undefined}
        logoSrc={contentBlocks['img_history_chapter_logo'] || undefined}
      />
    </>
  )
}

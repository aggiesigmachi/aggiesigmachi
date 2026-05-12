'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]
const TILT_SPRING = { stiffness: 260, damping: 28 }

function useTilt(maxDeg = 6) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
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

function ExploreCard({
  title,
  image,
  href,
  delay,
  fill = false,
}: {
  title: string
  image: string
  href: string
  delay: number
  fill?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const isReduced = useReducedMotion() ?? false
  const tilt = useTilt(6)

  return (
    <div
      ref={ref}
      className={fill ? 'h-full' : ''}
      style={isReduced ? undefined : { perspective: '1200px' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 36 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.75, ease: EASE, delay }}
        style={{
          rotateX: isReduced ? 0 : tilt.rotateX,
          rotateY: isReduced ? 0 : tilt.rotateY,
          transformStyle: isReduced ? 'flat' : 'preserve-3d',
          boxShadow: '0 4px 18px rgba(87,0,0,0.08), 0 2px 8px rgba(0,0,0,0.06)',
        }}
        whileHover={
          isReduced
            ? {}
            : {
                scale: 1.025,
                boxShadow: '0 20px 52px rgba(87,0,0,0.18), 0 8px 28px rgba(0,0,0,0.14)',
              }
        }
        onMouseMove={isReduced ? undefined : tilt.onMouseMove}
        onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
        className={`relative rounded-[4px] overflow-hidden border border-outline-subtle border-t-[2px] border-t-gold [@media(hover:none)]:!transform-none group${fill ? ' h-full' : ''}`}
      >
        {/* Image container — portrait on mobile; fills height when fill=true on sm+ */}
        <div
          className={`relative ${
            fill
              ? 'aspect-[3/4] sm:aspect-auto sm:h-full sm:min-h-[400px]'
              : 'aspect-[3/4] sm:aspect-[3/2]'
          }`}
        >
          <Image
            src={image}
            alt={title}
            fill
            quality={90}
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            sizes={
              fill
                ? '(max-width: 640px) 100vw, 50vw'
                : '(max-width: 640px) 100vw, 50vw'
            }
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0000]/92 via-[#0d0000]/38 to-transparent" />

          {/* Content pinned to bottom */}
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
            <h3
              className="font-serif text-white font-bold leading-[0.94] tracking-[-0.01em] mb-3"
              style={{ fontSize: 'clamp(1.4rem, 2.2vw, 1.9rem)' }}
            >
              {title}
            </h3>
            <div className="w-8 h-[2px] bg-gold mb-4" aria-hidden="true" />
            <Link
              href={href}
              className="inline-flex items-center gap-2 font-inter text-[11px] font-semibold tracking-[0.14em] uppercase text-gold-light hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light rounded-sm group/link"
            >
              <span className="relative">
                Learn More
                <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gold-light group-hover/link:w-full transition-[width] duration-200" aria-hidden="true" />
              </span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function ExploreSection({ imageOverrides = {}, contentBlocks = {} }: { imageOverrides?: Record<string, string>; contentBlocks?: Record<string, string> }) {
  const headerRef = useRef<HTMLDivElement>(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' })

  return (
    <section
      aria-labelledby="explore-heading"
      className="bg-cream py-10 md:py-14 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        {/* Section header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-7 md:mb-10"
        >
          <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-3">
            {contentBlocks['home_explore_eyebrow'] || 'Explore'}
          </p>
          <h2
            id="explore-heading"
            className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            {contentBlocks['home_explore_heading'] || 'Discover the Chapter'}
          </h2>
        </motion.div>

        {/*
          Layout:
          Mobile  — all three cards stacked in a single column
          sm+     — About Sigma Chi tall on the left (50 %),
                    Brothers on top + Recruitment below on the right (50 %)
        */}
        <div className="flex flex-col sm:flex-row gap-5 md:gap-6">

          {/* Left: About Sigma Chi — stretches to match the right column's combined height */}
          <div className="sm:w-1/2 sm:flex-shrink-0">
            <ExploreCard
              title={contentBlocks['home_explore_card1_title'] || 'About Sigma Chi'}
              image={imageOverrides['img_explore_about'] ?? '/images/mp2.jpg'}
              href="/history"
              delay={0}
              fill
            />
          </div>

          {/* Right column: Brothers (top) then Recruitment (bottom) */}
          <div className="sm:w-1/2 flex flex-col gap-5 md:gap-6">
            <ExploreCard
              title={contentBlocks['home_explore_card2_title'] || 'Brothers'}
              image={imageOverrides['img_explore_brothers'] ?? '/images/mp1.jpg'}
              href="/brothers"
              delay={0.1}
            />
            <ExploreCard
              title={contentBlocks['home_explore_card3_title'] || 'Recruitment'}
              image={imageOverrides['img_explore_recruitment'] ?? '/images/mp3.jpg'}
              href="/recruitment"
              delay={0.2}
            />
          </div>

        </div>
      </div>
    </section>
  )
}

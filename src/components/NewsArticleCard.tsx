'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, useInView, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'

interface NewsArticleCardProps {
  title: string
  slug: string
  excerpt: string | null
  published_date: string | null
  image_url: string | null
  index?: number
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

const TILT_SPRING = { stiffness: 260, damping: 28 }

function useTilt(maxDeg = 7) {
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

export default function NewsArticleCard({ title, slug, excerpt, published_date, image_url, index = 0 }: NewsArticleCardProps) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const isReduced = useReducedMotion() ?? false
  const tilt = useTilt(7)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={isReduced ? undefined : { perspective: '800px' }}
    >
      <motion.article
        style={{
          rotateX: isReduced ? 0 : tilt.rotateX,
          rotateY: isReduced ? 0 : tilt.rotateY,
          transformStyle: isReduced ? 'flat' : 'preserve-3d',
        }}
        whileHover={{ scale: isReduced ? 1 : 1.03 }}
        onMouseMove={isReduced ? undefined : tilt.onMouseMove}
        onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="group bg-surface-container border border-outline-subtle rounded-2xl overflow-hidden hover:border-gold hover:shadow-xl transition-[border-color,box-shadow] duration-300 flex flex-col will-change-transform [@media(hover:none)]:!transform-none"
      >
        {/* 1:1 square cover image */}
        <Link href={`/news/${slug}`} className="block relative aspect-square w-full overflow-hidden bg-crimson/10 shrink-0" tabIndex={-1} aria-hidden="true">
          {image_url ? (
            <Image
              src={image_url}
              alt={title}
              fill
              className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-crimson/20 to-crimson/5">
              <span className="font-serif text-crimson/30 text-5xl font-bold select-none">ΣΧ</span>
            </div>
          )}
        </Link>

        {/* Card content */}
        <div className="p-6 flex flex-col gap-3 flex-1">
          {published_date && (
            <p className="font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-gold">
              {formatDate(published_date)}
            </p>
          )}
          <h2 className="font-serif text-ink text-lg font-bold leading-snug group-hover:text-crimson transition-colors duration-200">
            <Link href={`/news/${slug}`}>{title}</Link>
          </h2>
          {excerpt && (
            <p className="font-inter text-ink-muted text-sm leading-relaxed line-clamp-3">
              {excerpt}
            </p>
          )}
          <div className="mt-auto pt-1">
            <Link
              href={`/news/${slug}`}
              className="inline-flex items-center gap-2 font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson hover:text-crimson-container transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm"
            >
              Read Article
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </motion.article>
    </motion.div>
  )
}

export function NewsArticleCardSkeleton({ index = 0 }: { index?: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="bg-surface-container border border-outline-subtle rounded-2xl overflow-hidden flex flex-col"
    >
      <div className="aspect-square w-full bg-gradient-to-br from-crimson/10 to-crimson/5 flex items-center justify-center">
        <span className="font-serif text-crimson/20 text-5xl font-bold select-none">ΣΧ</span>
      </div>
      <div className="p-6 flex flex-col gap-3">
        <div className="h-3 w-24 bg-outline-subtle rounded animate-pulse" />
        <div className="flex flex-col gap-2">
          <div className="h-5 w-full bg-outline-subtle rounded animate-pulse" />
          <div className="h-5 w-3/4 bg-outline-subtle rounded animate-pulse" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="h-3.5 w-full bg-outline-subtle/60 rounded animate-pulse" />
          <div className="h-3.5 w-full bg-outline-subtle/60 rounded animate-pulse" />
          <div className="h-3.5 w-2/3 bg-outline-subtle/60 rounded animate-pulse" />
        </div>
        <div className="mt-2 h-4 w-28 bg-outline-subtle/40 rounded animate-pulse" />
      </div>
    </motion.div>
  )
}

'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

export interface HomeArticle {
  id: string
  title: string
  slug: string
  excerpt: string | null
  published_date: string | null
  image_url: string | null
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function ArticleCard({ article, index }: { article: HomeArticle; index: number }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
      className="group flex-none w-[300px] sm:w-[340px] md:w-[380px] bg-cream rounded-[4px] overflow-hidden border border-white/10 hover:border-gold-light/40 transition-colors duration-300 flex flex-col"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.35)' }}
    >
      {/* Square cover image */}
      <Link href={`/news/${article.slug}`} tabIndex={-1} aria-hidden="true" className="block relative aspect-square w-full overflow-hidden shrink-0">
        {article.image_url ? (
          <Image
            src={article.image_url}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
            sizes="(max-width: 640px) 300px, (max-width: 768px) 340px, 380px"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-crimson/30 to-crimson/10 flex items-center justify-center">
            <span className="font-serif text-cream/20 text-6xl font-bold select-none">ΣΧ</span>
          </div>
        )}
      </Link>

      {/* Card body */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        {article.published_date && (
          <p className="font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-gold">
            {formatDate(article.published_date)}
          </p>
        )}
        <h3 className="font-serif text-ink font-bold text-base leading-snug group-hover:text-crimson transition-colors duration-200">
          <Link href={`/news/${article.slug}`}>{article.title}</Link>
        </h3>
        {article.excerpt && (
          <p className="font-inter text-ink-muted text-[13px] leading-relaxed line-clamp-2">
            {article.excerpt}
          </p>
        )}
        <div className="mt-auto pt-1">
          <Link
            href={`/news/${article.slug}`}
            className="inline-flex items-center gap-1.5 font-inter text-[10px] font-semibold tracking-[0.15em] uppercase text-crimson hover:text-crimson-container transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm"
          >
            Read Article
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export default function HomeNewsSection({ articles, contentBlocks = {} }: { articles: HomeArticle[]; contentBlocks?: Record<string, string> }) {
  const headerRef  = useRef<HTMLDivElement>(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' })
  const trackRef   = useRef<HTMLDivElement>(null)
  const [canLeft,  setCanLeft]  = useState(false)
  const [canRight, setCanRight] = useState(true)

  const CARD_W = 380 + 20 // card width + gap

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 4)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    updateArrows()
    el.addEventListener('scroll', updateArrows, { passive: true })
    const ro = new ResizeObserver(updateArrows)
    ro.observe(el)
    return () => { el.removeEventListener('scroll', updateArrows); ro.disconnect() }
  }, [updateArrows])

  function scrollLeft()  { trackRef.current?.scrollBy({ left: -CARD_W, behavior: 'smooth' }) }
  function scrollRight() { trackRef.current?.scrollBy({ left:  CARD_W, behavior: 'smooth' }) }

  if (!articles.length) return null

  return (
    <section
      aria-labelledby="home-news-heading"
      className="bg-crimson py-14 md:py-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        {/* Header row */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex items-end justify-between mb-8 md:mb-10 gap-4"
        >
          <div>
            <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-3">
              {contentBlocks['home_news_eyebrow'] || 'Latest from the Chapter'}
            </p>
            <h2
              id="home-news-heading"
              className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
            >
              {contentBlocks['home_news_heading'] || 'Chapter News'}
            </h2>
          </div>

          {/* Arrow buttons + View All */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Left arrow */}
            <button
              onClick={scrollLeft}
              disabled={!canLeft}
              aria-label="Scroll articles left"
              className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-cream/60 hover:text-cream hover:border-gold-light/50 disabled:opacity-25 disabled:cursor-not-allowed transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Right arrow */}
            <button
              onClick={scrollRight}
              disabled={!canRight}
              aria-label="Scroll articles right"
              className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-cream/60 hover:text-cream hover:border-gold-light/50 disabled:opacity-25 disabled:cursor-not-allowed transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>

            <Link
              href="/news"
              className="hidden sm:inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold tracking-[0.14em] uppercase text-gold-light hover:text-cream transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light rounded-sm ml-1"
            >
              View All
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </motion.div>

        {/* Scrollable track */}
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-scroll scrollbar-hide pb-2"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {articles.map((article, i) => (
            <div key={article.id} style={{ scrollSnapAlign: 'start' }}>
              <ArticleCard article={article} index={i} />
            </div>
          ))}
        </div>

        {/* Mobile View All */}
        <div className="sm:hidden mt-6 flex justify-center">
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold tracking-[0.14em] uppercase text-gold-light hover:text-cream transition-colors duration-200"
          >
            View All Articles
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

      </div>
    </section>
  )
}

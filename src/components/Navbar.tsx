'use client'

/*
  Navbar — with scroll spy.

  Active state strategy:
  ┌─────────────────────┬───────────────────────────────────────────┐
  │ /brothers           │ pathname === '/brothers'                   │
  │ /recruitment        │ pathname === '/recruitment'                │
  └─────────────────────┴───────────────────────────────────────────┘

  IntersectionObserver approach (preferred over scroll listener):
  - Fires only when a section crosses the detection threshold
  - rootMargin: '-20% 0px -60% 0px'
      Top:    ignore top 20% of viewport (navbar overlap buffer)
      Bottom: ignore bottom 60% of viewport
      Net result: section triggers when it enters the middle band (20%–40%)
  - Zero performance cost vs. scroll listeners (browser-native)
  - Only attached on the homepage; cleaned up on route change

  Sliding underline:
  - motion.span with layoutId="nav-indicator" tracks position across links
  - When active link changes, Framer Motion animates the underline between them
  - spring(stiffness:400, damping:35) = snappy but not instant
  - LayoutGroup scopes the layoutId so it doesn't conflict with other pages
*/

import { useState, useEffect } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import CTAButton from './CTAButton'

const NAV_LINKS = [
  { label: 'Home',           href: '/',                sectionId: null              },
  { label: 'History',        href: '/history',         sectionId: null              },
  { label: 'Brothers',       href: '/brothers',        sectionId: null              },
  { label: 'Recruitment',    href: '/recruitment',     sectionId: null              },
  { label: 'House Campaign', href: '/house',           sectionId: null              },
  { label: 'News',           href: '/news',            sectionId: null              },
]

export default function Navbar({ logoUrl }: { logoUrl?: string }) {
  const pathname               = usePathname()
  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')

  // ── Scroll detection — RAF-throttled so setState fires at most once per frame ──
  useEffect(() => {
    let rafId = 0
    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => setScrolled(window.scrollY > 24))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafId) }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  // ── IntersectionObserver for homepage sections ──
  useEffect(() => {
    if (pathname !== '/') {
      setActiveSection('')
      return
    }

    const ids = NAV_LINKS.flatMap(l => l.sectionId ? [l.sectionId] : [])
    const observers: IntersectionObserver[] = []

    ids.forEach(id => {
      const el = document.getElementById(id)
      if (!el) return

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id)
        },
        /*
          rootMargin breakdown:
            -20% top    → skip the navbar zone (prevents false triggers near top)
            0   sides   → full width
            -60% bottom → only fire when section reaches upper 40% of viewport
          Combined: section detected when between 20% and 40% from viewport top.
        */
        { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
      )

      observer.observe(el)
      observers.push(observer)
    })

    return () => observers.forEach(o => o.disconnect())
  }, [pathname])

  // ── Active link logic ──
  function isActiveLink(href: string, sectionId: string | null): boolean {
    if (sectionId) {
      // Anchor link: match both pathname and observed section
      return pathname === '/' && activeSection === sectionId
    }
    // Page route: exact pathname match
    return pathname === href
  }

  return (
    <motion.nav
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] }}
      className={[
        'fixed inset-x-0 top-0 z-50 border border-b-[3px] transition-colors duration-300',
        scrolled
          ? 'bg-cream border-outline-subtle border-b-crimson shadow-[0_2px_16px_rgba(87,0,0,0.07)]'
          : 'bg-transparent border-transparent border-b-transparent',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-[72px] flex items-center justify-between gap-8">

        {/* ── Logo ── */}
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm"
        >
          <Image
            src={logoUrl || '/images/logo.png'}
            alt="Sigma Chi crest"
            width={48}
            height={48}
            className="h-10 md:h-11 w-auto object-contain rounded-full"
            priority
          />
          <div className="flex flex-col leading-tight">
            <span className={[
              'font-serif font-bold tracking-wide transition-colors duration-200 text-xl md:text-2xl',
              scrolled ? 'text-crimson' : 'text-white',
            ].join(' ')}>
              SIGMA CHI
            </span>
            <span className={[
              'font-inter text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors duration-200',
              scrolled ? 'text-ink-muted' : 'text-white/60',
            ].join(' ')}>
              Eta Upsilon · Texas A&M
            </span>
          </div>
        </Link>

        {/* ── Desktop nav links with sliding indicator ── */}
        <LayoutGroup>
          <div
            className="hidden md:flex items-center gap-7 flex-1 justify-center"
            role="navigation"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map(({ label, href, sectionId }) => {
              const active = isActiveLink(href, sectionId)

              // Flip colors: default → hover reveal
              const defaultColor = scrolled ? (active ? 'text-crimson' : 'text-ink')       : (active ? 'text-white' : 'text-white/75')
              const hoverColor   = scrolled ? 'text-crimson'                                 : 'text-gold-light'

              return (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'relative group font-inter text-[13px] tracking-[0.08em]',
                    'cursor-pointer whitespace-nowrap pb-1',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm',
                    defaultColor,
                  ].join(' ')}
                >
                  {/*
                    Radiant flip pattern:
                    - outer span: overflow-hidden clips both text copies
                    - span 1 (default): visible, flips UP on hover
                    - span 2 (hover color): starts below, flips UP into view on hover
                    Both translate at same speed → seamless vertical flip
                  */}
                  <span className="block overflow-hidden relative leading-none h-[1.1em]">
                    {/* Default text — exits upward */}
                    <span className={[
                      'block transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)]',
                      'group-hover:-translate-y-full',
                    ].join(' ')}>
                      {label}
                    </span>
                    {/* Hover text — enters from below, different color */}
                    <span className={[
                      'absolute top-0 left-0 right-0 translate-y-full',
                      'transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)]',
                      'group-hover:translate-y-0',
                      hoverColor,
                    ].join(' ')}>
                      {label}
                    </span>
                  </span>

                  {/* Hover underline — slides in from left on non-active items */}
                  {!active && (
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute bottom-0 left-0 h-[2px] w-0 rounded-full',
                        'group-hover:w-full transition-[width] duration-300',
                        scrolled ? 'bg-crimson' : 'bg-gold-light',
                      ].join(' ')}
                    />
                  )}

                  {/* Active underline */}
                  {active && (
                    <motion.span
                      layoutId="nav-indicator"
                      className={[
                        'absolute bottom-0 left-0 right-0 h-[2px] rounded-full',
                        scrolled ? 'bg-crimson' : 'bg-gold-light',
                      ].join(' ')}
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>
        </LayoutGroup>

        {/* ── Alumni Portal CTA ── */}
        <a
          href="https://www.trailblaize.net/"
          target="_blank"
          rel="noopener noreferrer"
          className={[
            'group hidden md:inline-flex items-center justify-center shrink-0 overflow-hidden',
            'font-inter text-[11px] font-semibold tracking-[0.15em] uppercase',
            'px-5 py-2 border rounded-[4px] cursor-pointer transition-colors duration-300',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-crimson',
            scrolled
              ? 'border-crimson text-crimson hover:bg-crimson/[0.05]'
              : 'border-cream/40 text-cream hover:border-cream/70 hover:bg-cream/[0.06]',
          ].join(' ')}
        >
          <span className="block overflow-hidden relative leading-none h-[1.1em]">
            <span className="block transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
              Alumni Portal
            </span>
            <span className={[
              'absolute top-0 left-0 right-0 translate-y-full',
              'transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0',
              scrolled ? 'text-gold' : 'text-gold-light',
            ].join(' ')}>
              Alumni Portal
            </span>
          </span>
        </a>

        {/* ── Mobile hamburger ── */}
        <button
          onClick={() => setMobileOpen(o => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="md:hidden flex flex-col justify-center gap-[5px] w-11 h-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm ml-auto -mr-1"
        >
          {(['top', 'mid', 'bot'] as const).map((pos) => (
            <span
              key={pos}
              className={[
                'block w-6 h-px transition-all duration-200 origin-center',
                scrolled ? 'bg-ink' : 'bg-white',
                pos === 'top' && mobileOpen ? 'rotate-45 translate-y-[7px]' : '',
                pos === 'mid' && mobileOpen ? 'opacity-0 scale-x-0' : '',
                pos === 'bot' && mobileOpen ? '-rotate-45 -translate-y-[7px]' : '',
              ].filter(Boolean).join(' ')}
            />
          ))}
        </button>
      </div>

      {/* ── Mobile menu — full-screen crimson overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-crimson z-40 flex flex-col px-6 pt-8 pb-[calc(2.5rem+env(safe-area-inset-bottom))] gap-1 overflow-y-auto"
            role="navigation"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map(({ label, href, sectionId }, i) => {
              const active = isActiveLink(href, sectionId)
              return (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3, ease: 'easeOut' }}
                >
                  <Link
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'block font-serif text-3xl font-bold py-4 border-b border-[#800000]',
                      'transition-colors duration-200 cursor-pointer',
                      active
                        ? 'text-gold-container'
                        : 'text-gold-light hover:text-gold-container',
                    ].join(' ')}
                  >
                    {label}
                  </Link>
                </motion.div>
              )
            })}
            <div className="mt-8 flex flex-col gap-3">
              <CTAButton
                label="Alumni Portal"
                href="https://www.trailblaize.net/"
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
                className="w-full justify-center py-4"
                onClick={() => setMobileOpen(false)}
              />
              <CTAButton
                label="Rush Sigma Chi"
                href="/recruitment"
                variant="primary"
                className="w-full justify-center py-4"
                onClick={() => setMobileOpen(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

/*
  Footer — Server Component (no "use client" — no hooks or motion needed).

  Design decisions:
  - bg-crimson base: mirrors the hero, creating a visual frame
    (cream content sandwiched between two crimson ends — institutional bookending)
  - Heritage Divider (DESIGN.md): horizontal line with centered gold diamond
    separates the link grid from the copyright bar
  - label-caps headings: Inter 11px, 600, uppercase, 0.15em — DESIGN.md spec
  - cream/70 links → cream/100 on hover: readable, not harsh, feels warm
  - Social icons: aria-label on each for screen readers, hover lifts with gold tint
  - Fully semantic: <footer>, <nav>, <ul>/<li>/<a>, role="list"
  - Props: brandName, chapter, university — override defaults without touching markup
*/
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FooterProps {
  brandName?: string
  chapter?: string
  university?: string
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const CHAPTER_LINKS = [
  { label: 'History',        href: '/history'         },
  { label: 'Brothers',       href: '/brothers'        },
  { label: 'Recruitment',    href: '/recruitment'     },
  { label: 'House Campaign', href: '/house'           },
  { label: 'News',           href: '/news'            },
]

const RESOURCE_LINKS = [
  { label: 'Alumni Portal', href: 'https://www.trailblaize.net/' },
  { label: 'Rush Info',     href: '/recruitment'     },
  { label: 'Contact Us',    href: '/contact'          },
]

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy-policy', external: false },
  { label: 'Terms of Use',   href: '/terms',           external: false },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

/** DESIGN.md: "Heritage Divider — horizontal line with small gold diamond center" */
function HeritageDivider() {
  return (
    <div className="flex items-center gap-4 py-8" role="separator" aria-hidden="true">
      <div className="flex-1 h-px bg-crimson-container" />
      {/* Rotated square = diamond */}
      <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className="shrink-0 text-gold-light" aria-hidden="true">
        <rect x="1" y="1" width="6" height="6" fill="currentColor" transform="rotate(45 4 4)" />
      </svg>
      <div className="flex-1 h-px bg-crimson-container" />
    </div>
  )
}

/** Generic link list used for Chapter and Resources columns */
function LinkList({ links }: { links: typeof CHAPTER_LINKS }) {
  return (
    <ul role="list" className="flex flex-col gap-3">
      {links.map(({ label, href }) => (
        <li key={label}>
          <Link
            href={href}
            className={
              'font-inter text-[14px] text-cream/65 ' +
              'hover:text-cream transition-colors duration-200 cursor-pointer ' +
              'focus-visible:outline-none focus-visible:text-gold-light'
            }
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

// ─── Social icons (inline SVG — no icon library dependency) ───────────────────

function IconInstagram() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}


function IconFacebook() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function IconLinkedIn() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://www.instagram.com/tamusigmachi/',    Icon: IconInstagram },
  { label: 'Facebook',  href: 'https://www.facebook.com/TAMUSigmaChi/',     Icon: IconFacebook  },
  { label: 'LinkedIn',  href: '#',                                           Icon: IconLinkedIn  },
]

// ─── Main Component ───────────────────────────────────────────────────────────

export default async function Footer({
  brandName  = 'Sigma Chi',
  chapter    = 'Eta Upsilon Chapter',
  university = 'Texas A&M University',
}: FooterProps) {
  const supabase = await createClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')
  const cb: Record<string, string> = {}
  for (const b of blocks ?? []) cb[b.id] = typeof b.value === 'string' ? b.value : String(b.value)

  const aboutText      = cb['footer_about_text']    || `Building men of character, scholarship, and leadership at ${university} since 1976.`
  const instagramUrl   = cb['footer_instagram_url'] || 'https://www.instagram.com/tamusigmachi/'
  const facebookUrl    = cb['footer_facebook_url']  || 'https://www.facebook.com/TAMUSigmaChi/'
  const linkedinUrl    = cb['footer_linkedin_url']  || '#'
  const motto          = cb['footer_motto']         || 'In Hoc Signo Vinces'
  const followText     = cb['footer_follow_text']   || 'Follow the chapter for news, events, and brotherhood updates.'

  const dynamicSocials = [
    { label: 'Instagram', href: instagramUrl, Icon: IconInstagram },
    { label: 'Facebook',  href: facebookUrl,  Icon: IconFacebook  },
  ]

  const year = new Date().getFullYear()

  return (
    <footer className="bg-crimson border-t-[3px] border-crimson-container">

      {/* ── Main grid ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-14 md:pt-16 pb-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Col 1 — Brand */}
          <div className="sm:col-span-2 lg:col-span-1 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3 group w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light rounded-sm">
              <Image
                src="/images/logo.png"
                alt="Sigma Chi crest"
                width={44}
                height={44}
                className="h-11 w-auto object-contain rounded-full"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-serif text-cream text-lg font-bold tracking-wide group-hover:text-gold-light transition-colors duration-200">
                  {brandName}
                </span>
                <span className="font-inter text-cream/55 text-[10px] font-semibold tracking-[0.18em] uppercase">
                  {chapter}
                </span>
              </div>
            </Link>

            {/* Motto */}
            <p className="font-serif text-cream/55 italic text-[15px] leading-relaxed">
              {motto}
            </p>

            <p className="font-inter text-cream/45 text-[13px] leading-[1.65] max-w-[240px]">
              {aboutText}
            </p>
          </div>

          {/* Col 2 — The Chapter */}
          <div>
            <h3 className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-5">
              The Chapter
            </h3>
            <nav aria-label="Chapter links">
              <LinkList links={CHAPTER_LINKS} />
            </nav>
          </div>

          {/* Col 3 — Resources */}
          <div>
            <h3 className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-5">
              Resources
            </h3>
            <nav aria-label="Resource links">
              <LinkList links={RESOURCE_LINKS} />
            </nav>
          </div>

          {/* Col 4 — Connect */}
          <div>
            <h3 className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-5">
              Connect
            </h3>
            <p className="font-inter text-cream/55 text-[13px] leading-relaxed mb-6 text-balance">
              {followText}
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3" role="list" aria-label="Social media links">
              {dynamicSocials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow us on ${label}`}
                  role="listitem"
                  className={
                    'flex items-center justify-center w-9 h-9 rounded-[4px] ' +
                    'text-cream/55 bg-crimson-container/40 border border-crimson-container ' +
                    'hover:text-gold-light hover:border-gold-light/40 hover:bg-crimson-container/60 ' +
                    'transition-all duration-200 cursor-pointer ' +
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light'
                  }
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Heritage Divider — DESIGN.md: gold diamond centered on a line */}
        <HeritageDivider />

        {/* Copyright bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-8">
          <div className="flex flex-col gap-0.5">
            <p className="font-inter text-cream/40 text-[12px] tracking-wide">
              © {year} {brandName} Fraternity, {chapter}. All rights reserved.
            </p>
            <p className="font-inter text-cream/[0.14] text-[10px] tracking-[0.18em] uppercase select-none hover:text-cream/30 transition-colors duration-500 cursor-default">
              crafted by thomas pham · f23
            </p>
          </div>

          {/* Legal links + Exec Portal */}
          <nav aria-label="Legal links">
            <ul role="list" className="flex items-center gap-5">
              {LEGAL_LINKS.map(({ label, href, external }) => (
                <li key={label}>
                  {external ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-inter text-cream/35 text-[12px] hover:text-cream/70 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-gold-light"
                    >
                      {label}
                    </a>
                  ) : (
                    <Link
                      href={href}
                      className="font-inter text-cream/35 text-[12px] hover:text-cream/70 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-gold-light"
                    >
                      {label}
                    </Link>
                  )}
                </li>
              ))}
              <li>
                <Link
                  href="/login"
                  className="font-inter text-cream/35 text-[12px] hover:text-cream/70 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-gold-light"
                >
                  Exec Portal
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}

'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

const CONTACTS = [
  {
    name:  'Luke Ubanoski',
    role:  'Consul',
    email: 'aggiesigmachipresident@gmail.com',
  },
  {
    name:  'Thomas Pham',
    role:  'Pro-Consul',
    email: 'aggiesigmachivp@gmail.com',
  },
  {
    name:  'Connor Quilici',
    role:  'VP of Finance',
    email: 'aggiesigmachitreasurer@gmail.com',
  },
  {
    name:  'Drew Kates',
    role:  'Alumni Chair',
    email: 'drewkates@tamu.edu',
  },
  {
    name:  'Ryan Adamec',
    role:  'VP of Philanthropy',
    email: 'Aggiesigmachiphil@gmail.com',
  },
]

function ContactCard({ contact, delay }: { contact: (typeof CONTACTS)[number]; delay: number }) {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE, delay }}
      className="bg-white border border-outline-subtle border-t-[2px] border-t-gold rounded-[4px] p-8 flex flex-col gap-4"
      style={{ boxShadow: '0 2px 12px rgba(87,0,0,0.05)' }}
    >
      <p className="font-inter text-[11px] font-semibold tracking-[0.2em] uppercase text-crimson">
        {contact.role}
      </p>

      <h2
        className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em]"
        style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)' }}
      >
        {contact.name}
      </h2>

      <div className="w-8 h-[2px] bg-gold" aria-hidden="true" />

      <a
        href={`mailto:${contact.email}`}
        className="inline-flex items-center gap-2 font-inter text-[14px] text-ink-muted hover:text-crimson transition-colors duration-200 group w-fit"
      >
        <svg
          className="w-4 h-4 shrink-0 text-gold group-hover:text-crimson transition-colors duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M2 7l10 7 10-7" />
        </svg>
        <span className="relative">
          {contact.email}
          <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-crimson group-hover:w-full transition-[width] duration-200" aria-hidden="true" />
        </span>
      </a>
    </motion.div>
  )
}

export default function ContactSection({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  let contacts = CONTACTS
  if (contentBlocks['contact_contacts']) {
    try {
      const parsed = JSON.parse(contentBlocks['contact_contacts'])
      if (Array.isArray(parsed) && parsed.length) contacts = parsed
    } catch {}
  }

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
        {contacts.map((contact, i) => (
          <ContactCard key={contact.email ?? i} contact={contact} delay={i * 0.1} />
        ))}
      </div>

      {/* Heritage divider — matches privacy policy */}
      <div className="flex items-center gap-4 mt-12" aria-hidden="true">
        <div className="flex-1 h-px bg-outline-subtle" />
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className="shrink-0 text-gold">
          <rect x="1" y="1" width="6" height="6" fill="currentColor" transform="rotate(45 4 4)" />
        </svg>
        <div className="flex-1 h-px bg-outline-subtle" />
      </div>
    </div>
  )
}

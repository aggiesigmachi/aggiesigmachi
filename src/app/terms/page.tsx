import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Terms of Use — Sigma Chi Texas A&M',
  description: 'Terms of use for the Eta Upsilon Chapter of Sigma Chi at Texas A&M University website.',
  robots: { index: false, follow: false },
}

const DEFAULT_SECTIONS = [
  {
    heading: 'Acceptance of Terms',
    body: 'By accessing and using this website, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use this site.',
  },
  {
    heading: 'Use of Content',
    body: 'All content on this website, including text, images, logos, and graphics, is the property of the Eta Upsilon Chapter of Sigma Chi or its content suppliers and is protected by applicable intellectual property laws. Unauthorized use of any materials is prohibited.',
  },
  {
    heading: 'Accuracy of Information',
    body: 'We make every effort to ensure that information on this website is accurate and up to date. However, we make no representations or warranties of any kind regarding the completeness, accuracy, or reliability of any information on this site.',
  },
  {
    heading: 'External Links',
    body: 'This website may contain links to external sites. We are not responsible for the content or privacy practices of those sites. Links do not constitute an endorsement of the linked site or its content.',
  },
  {
    heading: 'Contact',
    body: 'Questions about these terms may be directed to the chapter leadership via the Contact page.',
  },
]

export default async function TermsPage() {
  const supabase = await createClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')

  let sections = DEFAULT_SECTIONS
  const raw = blocks?.find(b => b.id === 'terms_sections')?.value
  if (raw) {
    try {
      const parsed = JSON.parse(typeof raw === 'string' ? raw : JSON.stringify(raw))
      if (Array.isArray(parsed) && parsed.length) sections = parsed
    } catch {}
  }

  return (
    <main className="bg-cream min-h-screen">
      <div className="bg-crimson border-b-[3px] border-crimson-container pt-28 pb-16 md:pt-32 md:pb-20 px-6 md:px-10">
        <div className="max-w-3xl mx-auto">
          <p className="font-inter text-[11px] font-semibold tracking-[0.22em] uppercase text-gold-light mb-4">
            Eta Upsilon Chapter · Texas A&M University
          </p>
          <h1
            className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em] mb-5"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}
          >
            Terms of Use
          </h1>
          <p className="font-inter text-cream/60 text-base leading-relaxed max-w-xl">
            Please read these terms carefully before using the Eta Upsilon Chapter website.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="flex flex-col gap-12">
          {sections.map(({ heading, body }, i) => (
            <section key={i} aria-labelledby={`term-${i}`}>
              <h2
                id={`term-${i}`}
                className="font-serif text-ink font-bold text-xl md:text-2xl leading-snug tracking-[-0.01em] mb-4"
              >
                {heading}
              </h2>
              <div className="w-8 h-[2px] bg-gold mb-5" aria-hidden="true" />
              <p className="font-inter text-ink-muted text-[15px] leading-[1.8] whitespace-pre-line">
                {body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-16 mb-10" aria-hidden="true">
          <div className="flex-1 h-px bg-outline-subtle" />
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className="shrink-0 text-gold">
            <rect x="1" y="1" width="6" height="6" fill="currentColor" transform="rotate(45 4 4)" />
          </svg>
          <div className="flex-1 h-px bg-outline-subtle" />
        </div>

        <p className="font-inter text-ink-muted/60 text-[13px] leading-relaxed text-center">
          For chapter inquiries, visit our{' '}
          <a href="/contact" className="text-crimson hover:text-crimson/70 transition-colors duration-200 underline underline-offset-2">
            Contact page
          </a>
          .
        </p>
      </div>

      <Footer />
    </main>
  )
}

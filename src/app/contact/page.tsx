import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import ContactSection from '@/components/ContactSection'
import { createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Contact Us — Sigma Chi Texas A&M',
  description:
    'Get in touch with the leadership of the Eta Upsilon Chapter of Sigma Chi at Texas A&M University.',
}

export default async function ContactPage() {
  const supabase = createServiceClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')

  const contentBlocks: Record<string, string> = {}
  for (const b of blocks ?? []) {
    contentBlocks[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  const heading = contentBlocks['contact_page_heading'] ?? 'Contact Us'
  const body    = contentBlocks['contact_page_body']    ?? 'Reach out to our chapter leadership directly. We are happy to answer questions about recruitment, alumni affairs, or anything else.'

  return (
    <main className="bg-cream min-h-screen">
      <div className="bg-crimson border-b-[3px] border-crimson-container pt-28 pb-16 md:pt-32 md:pb-20 px-6 md:px-10">
        <div className="max-w-5xl mx-auto">
          <p className="font-inter text-[11px] font-semibold tracking-[0.22em] uppercase text-gold-light mb-4">
            {contentBlocks['contact_page_eyebrow'] || 'Eta Upsilon Chapter · Texas A&M University'}
          </p>
          <h1
            className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em] mb-5"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}
          >
            {heading}
          </h1>
          <p className="font-inter text-cream/60 text-base leading-relaxed max-w-xl">
            {body}
          </p>
        </div>
      </div>

      <ContactSection contentBlocks={contentBlocks} />

      <Footer />
    </main>
  )
}

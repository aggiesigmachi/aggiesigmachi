import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import HistoryContent from '@/components/HistoryContent'
import Footer from '@/components/Footer'
import { createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'History — Sigma Chi Texas A&M',
  description:
    'The history of Sigma Chi Fraternity — from its founding on June 28, 1855 at Miami University to the Eta Upsilon Chapter at Texas A&M.',
}

export default async function HistoryPage() {
  const supabase = createServiceClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')

  const contentBlocks: Record<string, string> = {}
  for (const b of blocks ?? []) {
    contentBlocks[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  return (
    <main className="bg-cream min-h-screen">
      <Hero
        imageSrc={contentBlocks['img_history_hero'] || '/images/founders.png'}
        headline={contentBlocks['history_hero_headline'] || 'Our History'}
        subtitle={contentBlocks['history_hero_subtitle'] || 'From a single act of principle at Miami University in 1855, seven men built a fraternity that has endured for over 170 years.'}
        scrollLabel="Explore Our History"
        showStats={false}
        showMotto={true}
      />
      <HistoryContent contentBlocks={contentBlocks} />
      <Footer />
    </main>
  )
}

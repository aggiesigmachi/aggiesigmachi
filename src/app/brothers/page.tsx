import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import MeetTheChapter from '@/components/MeetTheChapter'
import ChapterImpact from '@/components/ChapterImpact'
import BrotherInternships from '@/components/BrotherInternships'
import Footer from '@/components/Footer'
import { createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Brothers — Sigma Chi Texas A&M',
  description:
    'Meet the brothers of the Eta Upsilon Chapter of Sigma Chi at Texas A&M University.',
}

export default async function BrothersPage() {
  const supabase = createServiceClient()
  const MOSAIC_IDS = ['img_brothers_hero','img_mosaic_brotherhood','img_mosaic_tradition','img_mosaic_excellence','img_mosaic_leadership','img_mosaic_service','img_mosaic_in_hoc','img_mosaic_legacy']

  const [{ data: blocks }] = await Promise.all([
    supabase.from('content_blocks').select('id, value'),
  ])

  const contentBlocks: Record<string, string> = {}
  const imageOverrides: Record<string, string> = {}
  for (const b of blocks ?? []) {
    const val = typeof b.value === 'string' ? b.value : JSON.stringify(b.value)
    contentBlocks[b.id] = val
    if (MOSAIC_IDS.includes(b.id)) imageOverrides[b.id] = val
  }

  return (
    <main className="bg-cream min-h-screen">
      <Hero
        imageSrc={imageOverrides['img_brothers_hero'] ?? '/images/brothers-dye.jpg'}
        headline={contentBlocks['brothers_hero_headline'] || 'The Men Behind It All'}
        subtitle={contentBlocks['brothers_hero_subtitle'] || 'A look into the individuals who shape our chapter culture and push each other to grow. This is what real brotherhood looks like.'}
        scrollLabel={contentBlocks['brothers_hero_scroll'] || 'Meet the Brothers'}
        showStats={false}
        showMotto={false}
      />
      <MeetTheChapter contentBlocks={contentBlocks} />
      <ChapterImpact contentBlocks={contentBlocks} imageOverrides={imageOverrides} />
      <BrotherInternships contentBlocks={contentBlocks} />
      <Footer />
    </main>
  )
}

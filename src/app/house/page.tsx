import type { Metadata } from 'next'
import HouseCampaign from '@/components/HouseCampaign'
import Footer from '@/components/Footer'
import { createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'House Campaign — Sigma Chi Texas A&M',
  description:
    'The Next 50 Years. Help build the future home of the Eta Upsilon Chapter of Sigma Chi at Texas A&M University.',
}

const HOUSE_IMAGE_IDS = ['img_house_aerial', 'img_house_great_room', 'img_house_court', 'img_house_chapter_room', 'img_house_ceremony']

export default async function HousePage() {
  const supabase = createServiceClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')

  const contentBlocks: Record<string, string> = {}
  const imageOverrides: Record<string, string> = {}
  for (const b of blocks ?? []) {
    const val = typeof b.value === 'string' ? b.value : String(b.value)
    contentBlocks[b.id] = val
    if (HOUSE_IMAGE_IDS.includes(b.id)) imageOverrides[b.id] = val
  }

  return (
    <main className="bg-black">
      <HouseCampaign imageOverrides={imageOverrides} contentBlocks={contentBlocks} />
      <Footer />
    </main>
  )
}

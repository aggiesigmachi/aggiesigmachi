import Hero from '@/components/Hero'
import ExploreSection from '@/components/ExploreSection'
import HomeNewsSection from '@/components/HomeNewsSection'
import BrotherQuotes from '@/components/BrotherQuotes'
import Footer from '@/components/Footer'
import { createServiceClient } from '@/lib/supabase/server'
import type { BrotherQuote } from '@/components/BrotherQuotes'

export default async function HomePage() {
  const supabase = createServiceClient()

  const [{ data: blocks }, { data: articles }] = await Promise.all([
    supabase.from('content_blocks').select('id, value'),
    supabase
      .from('news_articles')
      .select('id, title, slug, excerpt, published_date, image_url')
      .eq('is_published', true)
      .order('published_date', { ascending: false })
      .limit(3),
  ])

  const contentBlocks: Record<string, string> = {}
  for (const b of blocks ?? []) {
    contentBlocks[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  const IMAGE_IDS = ['img_home_hero', 'img_explore_about', 'img_explore_brothers', 'img_explore_recruitment']
  const imgs: Record<string, string> = {}
  for (const id of IMAGE_IDS) {
    if (contentBlocks[id]) imgs[id] = contentBlocks[id]
  }

  let quotes: BrotherQuote[] = []
  if (contentBlocks['home_brother_quotes']) {
    try {
      const parsed = JSON.parse(contentBlocks['home_brother_quotes'])
      if (Array.isArray(parsed) && parsed.length) quotes = parsed
    } catch {}
  }

  return (
    <main className="bg-cream min-h-screen">
      <Hero imageSrc={imgs['img_home_hero']} contentBlocks={contentBlocks} />
      <ExploreSection imageOverrides={imgs} contentBlocks={contentBlocks} />
      <HomeNewsSection articles={articles ?? []} contentBlocks={contentBlocks} />
      <BrotherQuotes
        quotes={quotes}
        heading={contentBlocks['home_quotes_heading'] || 'In Their Own Words'}
        eyebrow={contentBlocks['home_quotes_eyebrow'] || 'Brother Testimonials'}
      />
      <Footer />
    </main>
  )
}

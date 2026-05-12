import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import Footer from '@/components/Footer'
import NewsArticleCard, { NewsArticleCardSkeleton } from '@/components/NewsArticleCard'
import { createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'News — Sigma Chi Texas A&M',
  description: 'The latest news and updates from the Eta Upsilon Chapter of Sigma Chi Fraternity at Texas A&M University.',
}

export default async function NewsPage() {
  const supabase = createServiceClient()

  const [{ data: articles }, { data: blocks }] = await Promise.all([
    supabase
      .from('news_articles')
      .select('id, title, slug, excerpt, published_date, image_url')
      .eq('is_published', true)
      .order('published_date', { ascending: false }),
    supabase
      .from('content_blocks')
      .select('id, value'),
  ])

  const contentBlocks: Record<string, string> = {}
  for (const b of blocks ?? []) {
    contentBlocks[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  const heroImage = contentBlocks['img_news_hero'] ?? '/images/circle-of-hands.jpg'
  const hasArticles = articles && articles.length > 0

  return (
    <main className="bg-cream min-h-screen">
      <Hero
        imageSrc={heroImage}
        headline={contentBlocks['news_hero_headline'] || 'Chapter News'}
        subtitle={contentBlocks['news_hero_subtitle'] || 'Stories, updates, and milestones from the Eta Upsilon Chapter.'}
        scrollLabel={contentBlocks['news_hero_scroll'] || 'Read Articles'}
        showStats={false}
        showMotto={false}
        contentBlocks={contentBlocks}
      />

      <section className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 py-20 md:py-28">
        <div className="mb-12">
          <p className="font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-gold mb-3">
            {contentBlocks['news_section_eyebrow'] || 'Eta Upsilon Chapter'}
          </p>
          <h2 className="font-serif text-ink text-3xl md:text-4xl font-bold">
            {contentBlocks['news_section_heading'] || 'Latest Articles'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hasArticles
            ? articles.map((article, i) => (
                <NewsArticleCard
                  key={article.id}
                  title={article.title}
                  slug={article.slug}
                  excerpt={article.excerpt}
                  published_date={article.published_date}
                  image_url={article.image_url}
                  index={i}
                />
              ))
            : [0, 1, 2].map(i => <NewsArticleCardSkeleton key={i} index={i} />)
          }
        </div>

        {hasArticles && articles.length === 0 && (
          <p className="font-inter text-ink-muted text-center py-16">
            No articles published yet. Check back soon.
          </p>
        )}
      </section>

      <Footer />
    </main>
  )
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Footer from '@/components/Footer'
import { createServiceClient } from '@/lib/supabase/server'
import { sanitizeRichText } from '@/lib/security/sanitize'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('news_articles')
    .select('title, excerpt')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!data) return { title: 'Article Not Found — Sigma Chi Texas A&M' }

  return {
    title: `${data.title} — Sigma Chi Texas A&M`,
    description: data.excerpt ?? undefined,
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const supabase = createServiceClient()

  const { data: article } = await supabase
    .from('news_articles')
    .select('title, slug, excerpt, body, image_url, published_date')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!article) notFound()
  const safeBody = article.body ? sanitizeRichText(article.body) : ''

  return (
    <main className="bg-cream min-h-screen">
      {/* Article header — crimson hero */}
      <header className="relative bg-gradient-to-b from-[#600000] via-[#780000] to-[#570000] pt-32 pb-20 px-5 sm:px-6 md:px-10">
        <div className="max-w-3xl mx-auto flex flex-col gap-5 text-center">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-gold-light/70 hover:text-gold-light transition-colors duration-200 self-center"
          >
            ← Back to News
          </Link>

          {article.published_date && (
            <p className="font-inter text-[10px] font-semibold tracking-[0.22em] uppercase text-gold-light">
              {formatDate(article.published_date)}
            </p>
          )}

          <h1 className="font-serif text-white font-bold text-3xl sm:text-4xl md:text-5xl leading-tight">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="font-inter text-cream/70 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
              {article.excerpt}
            </p>
          )}
        </div>
      </header>

      {/* Cover image — 1:1 square, centered, below header */}
      {article.image_url && (
        <div className="flex justify-center px-5 sm:px-6 md:px-10 -mt-8 relative z-10">
          <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden shadow-2xl border border-outline-subtle">
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 448px"
              priority
            />
          </div>
        </div>
      )}

      {/* Article body */}
      <article className={`max-w-3xl mx-auto px-5 sm:px-6 md:px-10 ${article.image_url ? 'pt-12 md:pt-16' : 'pt-16 md:pt-20'} pb-16 md:pb-20`}>
        {article.body ? (
          <div
            className="article-body font-inter text-ink leading-relaxed"
            dangerouslySetInnerHTML={{ __html: safeBody }}
          />
        ) : (
          <p className="font-inter text-ink-muted italic text-center py-12">
            Article content coming soon.
          </p>
        )}

        <div className="mt-16 pt-8 border-t border-outline-subtle">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson hover:text-crimson-container transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-sm"
          >
            ← All Articles
          </Link>
        </div>
      </article>

      <Footer />
    </main>
  )
}

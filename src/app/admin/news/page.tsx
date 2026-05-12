import { createClient } from '@/lib/supabase/server'
import NewsAdminClient from '@/components/admin/NewsAdminClient'

export default async function NewsAdminPage() {
  const supabase = await createClient()
  const { data: articles } = await supabase
    .from('news_articles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">News Articles</h1>
        <p className="text-gray-500 text-sm mt-1">Create and manage articles shown on the public news page.</p>
      </div>
      <NewsAdminClient initialArticles={articles ?? []} />
    </div>
  )
}

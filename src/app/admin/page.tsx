import { createServiceClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/security/admin-server'
import Link from 'next/link'

export default async function AdminDashboard() {
  const { role } = await requireAdmin()
  const serviceClient = createServiceClient()

  const isFullAccess = ['owner', 'exec', 'admin'].includes(role)
  const isPR         = role === 'pr'
  const isRush       = role === 'rush_chair'

  // Fetch data relevant to the current role
  const [
    statBlocks,
    submissions,
    upcomingEvents,
    recentArticles,
    publishedArticles,
    rushTeamCount,
  ] = await Promise.all([
    isFullAccess || isRush
      ? serviceClient.from('content_blocks').select('id, value').eq('id', 'chapter_stat_brothers').then(r => r.data)
      : Promise.resolve(null),
    isFullAccess || isRush
      ? serviceClient.from('pnm_submissions').select('id, first_name, last_name, email, submitted_at, category, bid_status').then(r => r.data)
      : Promise.resolve(null),
    isFullAccess || isRush
      ? serviceClient.from('rush_events').select('id, title, date, location').eq('is_published', true).gte('date', new Date().toISOString()).order('date', { ascending: true }).limit(3).then(r => r.data)
      : Promise.resolve(null),
    isFullAccess || isPR
      ? serviceClient.from('news_articles').select('id, title, is_published, created_at').order('created_at', { ascending: false }).limit(5).then(r => r.data)
      : Promise.resolve(null),
    isFullAccess || isPR
      ? serviceClient.from('news_articles').select('*', { count: 'exact', head: true }).eq('is_published', true).then(r => r.count)
      : Promise.resolve(null),
    isFullAccess || isRush
      ? serviceClient.from('rush_team').select('*', { count: 'exact', head: true }).then(r => r.count)
      : Promise.resolve(null),
  ])

  const brotherCount   = parseInt((statBlocks as {id:string;value:string}[] | null)?.[0]?.value ?? '133', 10)
  const total          = (submissions as {id:string}[] | null)?.length ?? 0
  const responses      = (submissions as {category:string|null}[] | null)?.filter(s => s.category === null).length ?? 0
  const good           = (submissions as {category:string|null}[] | null)?.filter(s => s.category === 'good').length ?? 0
  const bad            = (submissions as {category:string|null}[] | null)?.filter(s => s.category === 'bad').length ?? 0
  const goingToBid     = (submissions as {category:string|null}[] | null)?.filter(s => s.category === 'going_to_bid').length ?? 0
  const bidded         = (submissions as {category:string|null}[] | null)?.filter(s => s.category === 'bidded').length ?? 0
  const accepted       = (submissions as {bid_status:string|null}[] | null)?.filter(s => s.bid_status === 'accepted').length ?? 0
  const denied         = (submissions as {bid_status:string|null}[] | null)?.filter(s => s.bid_status === 'denied').length ?? 0
  const stillDeciding  = (submissions as {bid_status:string|null}[] | null)?.filter(s => s.bid_status === 'still_deciding').length ?? 0

  const recentSignups  = (submissions as {id:string;first_name:string;last_name:string;email:string;submitted_at:string;category:string|null}[] | null)
    ?.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
    .slice(0, 5) ?? []

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Sigma Chi — Eta Upsilon Chapter · Texas A&M</p>
      </div>

      {/* ── FULL ACCESS (owner / exec / admin) ── */}
      {isFullAccess && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Active Brothers"    value={brotherCount}          href="/admin/stats" />
            <StatCard label="PNM Signups"        value={total}                 href="/admin/recruitment" />
            <StatCard label="Published Articles" value={publishedArticles ?? 0} href="/admin/news" />
            <StatCard label="Rush Team Members"  value={rushTeamCount ?? 0}    href="/admin/rush-team" />
          </div>

          <PipelineCard
            responses={responses} good={good} bad={bad}
            goingToBid={goingToBid} bidded={bidded}
            accepted={accepted} denied={denied} stillDeciding={stillDeciding}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentSignupsCard signups={recentSignups} />
            <div className="flex flex-col gap-6">
              <UpcomingEventsCard events={upcomingEvents ?? []} />
              <RecentArticlesCard articles={recentArticles ?? []} />
            </div>
          </div>

          <QuickNav items={[
            { label: 'Stats', href: '/admin/stats' },
            { label: 'Content', href: '/admin/content' },
            { label: 'Media', href: '/admin/media' },
            { label: 'News', href: '/admin/news' },
            { label: 'Rush Team', href: '/admin/rush-team' },
            { label: 'Recruitment', href: '/admin/recruitment' },
            { label: 'Access', href: '/admin/access' },
          ]} />
        </>
      )}

      {/* ── PR ROLE ── */}
      {isPR && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard label="Published Articles" value={publishedArticles ?? 0} href="/admin/news" />
            <StatCard label="Draft Articles"
              value={(recentArticles?.filter(a => !a.is_published).length ?? 0)}
              href="/admin/news"
            />
          </div>

          <RecentArticlesCard articles={recentArticles ?? []} />

          <QuickNav items={[
            { label: 'Stats', href: '/admin/stats' },
            { label: 'Content', href: '/admin/content' },
            { label: 'Media', href: '/admin/media' },
            { label: 'News', href: '/admin/news' },
          ]} />
        </>
      )}

      {/* ── RUSH CHAIR ROLE ── */}
      {isRush && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard label="PNM Signups"       value={total}              href="/admin/recruitment" />
            <StatCard label="Rush Team Members" value={rushTeamCount ?? 0} href="/admin/rush-team" />
          </div>

          <PipelineCard
            responses={responses} good={good} bad={bad}
            goingToBid={goingToBid} bidded={bidded}
            accepted={accepted} denied={denied} stillDeciding={stillDeciding}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentSignupsCard signups={recentSignups} />
            <UpcomingEventsCard events={upcomingEvents ?? []} />
          </div>

          <QuickNav items={[
            { label: 'Rush Team', href: '/admin/rush-team' },
            { label: 'Recruitment', href: '/admin/recruitment' },
          ]} />
        </>
      )}

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="bg-white rounded-xl border border-gray-200 px-4 py-5 hover:border-[#570000] transition-colors group sm:px-6">
      <p className="text-3xl font-serif font-bold text-[#570000]">{value}</p>
      <p className="text-gray-500 text-sm mt-1 group-hover:text-gray-700 transition-colors">{label}</p>
    </Link>
  )
}

function PipelineCard({ responses, good, bad, goingToBid, bidded, accepted, denied, stillDeciding }: {
  responses: number; good: number; bad: number
  goingToBid: number; bidded: number
  accepted: number; denied: number; stillDeciding: number
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-3 sm:px-6">
        <h2 className="font-medium text-gray-800 text-sm">Recruitment Pipeline</h2>
        <Link href="/admin/recruitment" className="text-xs text-[#570000] hover:underline">View all →</Link>
      </div>
      <div className="px-4 py-5 flex flex-col gap-4 sm:px-6">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-3">
          <PipelineStage label="Responses"    count={responses}  color="bg-gray-100 text-gray-700" />
          <PipelineStage label="Good PNMs"    count={good}       color="bg-green-100 text-green-700" />
          <PipelineStage label="Going to Bid" count={goingToBid} color="bg-blue-100 text-blue-700" />
          <PipelineStage label="Bidded"       count={bidded}     color="bg-purple-100 text-purple-700" />
        </div>
        {bidded > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Bid Outcomes</p>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-3">
              <PipelineStage label="Accepted"       count={accepted}      color="bg-green-100 text-green-700" />
              <PipelineStage label="Still Deciding" count={stillDeciding} color="bg-amber-100 text-amber-700" />
              <PipelineStage label="Denied"         count={denied}        color="bg-red-100 text-red-600" />
            </div>
          </div>
        )}
        {bad > 0 && <p className="text-xs text-gray-400">{bad} marked as bad fit</p>}
      </div>
    </div>
  )
}

function PipelineStage({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className={`rounded-lg px-4 py-3 ${color}`}>
      <p className="text-xl font-bold font-serif">{count}</p>
      <p className="text-[11px] font-semibold mt-0.5">{label}</p>
    </div>
  )
}

function RecentSignupsCard({ signups }: { signups: {id:string;first_name:string;last_name:string;email:string;submitted_at:string;category:string|null}[] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-3 sm:px-6">
        <h2 className="font-medium text-gray-800 text-sm">Recent Signups</h2>
        <Link href="/admin/recruitment" className="text-xs text-[#570000] hover:underline">View all →</Link>
      </div>
      {!signups.length ? (
        <p className="text-gray-400 text-sm px-4 py-6 sm:px-6">No submissions yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {signups.map(s => (
            <div key={s.id} className="px-4 py-3 flex flex-col gap-2 sm:px-6 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-800 truncate">{s.first_name} {s.last_name}</span>
                <span className="text-xs text-gray-400 truncate">{s.email}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {s.category && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${categoryColor(s.category)}`}>
                    {categoryLabel(s.category)}
                  </span>
                )}
                <span className="text-xs text-gray-400">{new Date(s.submitted_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function UpcomingEventsCard({ events }: { events: {id:string;title:string;date:string|null;location:string|null}[] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-3 sm:px-6">
        <h2 className="font-medium text-gray-800 text-sm">Upcoming Rush Events</h2>
        <Link href="/admin/recruitment" className="text-xs text-[#570000] hover:underline">Manage →</Link>
      </div>
      {!events.length ? (
        <p className="text-gray-400 text-sm px-4 py-6 sm:px-6">No upcoming events published.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {events.map(e => (
            <div key={e.id} className="px-4 py-3 flex gap-4 items-start sm:px-6">
              {e.date && (
                <div className="shrink-0 text-center w-10">
                  <p className="text-[10px] font-semibold uppercase text-[#570000]">
                    {new Date(e.date).toLocaleString('en-US', { month: 'short', timeZone: 'America/Chicago' })}
                  </p>
                  <p className="text-lg font-bold text-gray-800 leading-none">{new Date(e.date).toLocaleString('en-US', { day: 'numeric', timeZone: 'America/Chicago' })}</p>
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-800 truncate">{e.title}</span>
                {e.location && <span className="text-xs text-gray-400">{e.location}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function RecentArticlesCard({ articles }: { articles: {id:string;title:string;is_published:boolean}[] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-3 sm:px-6">
        <h2 className="font-medium text-gray-800 text-sm">Recent Articles</h2>
        <Link href="/admin/news" className="text-xs text-[#570000] hover:underline">Manage →</Link>
      </div>
      {!articles.length ? (
        <p className="text-gray-400 text-sm px-4 py-6 sm:px-6">No articles yet.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {articles.map(a => (
            <div key={a.id} className="px-4 py-3 flex items-center justify-between gap-4 sm:px-6">
              <span className="text-sm text-gray-800 truncate">{a.title}</span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${a.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {a.is_published ? 'Published' : 'Draft'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function QuickNav({ items }: { items: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Navigation</p>
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:border-[#570000] hover:text-[#570000] transition-colors text-center"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  )
}

function categoryLabel(cat: string) {
  const map: Record<string, string> = { good: 'Good', bad: 'Bad', going_to_bid: 'Going to Bid', bidded: 'Bidded' }
  return map[cat] ?? cat
}

function categoryColor(cat: string) {
  const map: Record<string, string> = {
    good: 'bg-green-100 text-green-700', bad: 'bg-red-100 text-red-600',
    going_to_bid: 'bg-blue-100 text-blue-700', bidded: 'bg-purple-100 text-purple-700',
  }
  return map[cat] ?? 'bg-gray-100 text-gray-500'
}

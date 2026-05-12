import { createClient, createServiceClient } from '@/lib/supabase/server'

interface RushEvent {
  id: string
  title: string
  description: string | null
  date: string | null
  end_date: string | null
  location: string | null
}

export default async function RushSchedule() {
  const supabase     = await createClient()
  const svcClient    = createServiceClient()
  const [{ data: events }, { data: blocks }] = await Promise.all([
    supabase.from('rush_events').select('id, title, description, date, end_date, location').eq('is_published', true).order('date', { ascending: true }),
    svcClient.from('content_blocks').select('id, value').in('id', ['rush_schedule_season', 'rush_schedule_heading']),
  ])

  if (!events?.length) return null

  const cb: Record<string, string> = {}
  for (const b of blocks ?? []) cb[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  const season  = cb['rush_schedule_season']  || 'Spring 2026'
  const heading = cb['rush_schedule_heading'] || 'Rush Schedule'

  return (
    <section className="bg-cream border-t border-outline-subtle">
      <div className="max-w-4xl mx-auto px-6 md:px-10 py-16 md:py-20">
        <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-crimson mb-3">
          {season}
        </p>
        <h2
          className="font-serif text-ink font-bold leading-[0.94] tracking-[-0.02em] mb-10"
          style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
        >
          {heading}
        </h2>

        <div className="flex flex-col gap-4">
          {events.map(event => (
            <div
              key={event.id}
              className="flex gap-6 items-start bg-white border border-outline-subtle rounded-[4px] px-6 py-5"
              style={{ boxShadow: '0 2px 12px rgba(87,0,0,0.05)' }}
            >
              {event.date && (
                <div className="shrink-0 flex flex-col items-center text-center w-14">
                  <span className="font-inter text-[10px] font-semibold tracking-[0.1em] uppercase text-crimson">
                    {new Date(event.date).toLocaleString('en-US', { month: 'short', timeZone: 'America/Chicago' })}
                  </span>
                  <span className="font-serif text-3xl font-bold text-ink leading-none">
                    {new Date(event.date).toLocaleString('en-US', { day: 'numeric', timeZone: 'America/Chicago' })}
                  </span>
                </div>
              )}
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <h3 className="font-serif text-ink font-bold text-lg leading-snug">{event.title}</h3>
                {event.date && (
                  <p className="font-inter text-[12px] text-ink-muted">
                    {new Date(event.date).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' })}
                    {event.end_date && (
                      <span> – {new Date(event.end_date).toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' })}</span>
                    )}
                  </p>
                )}
                {event.location && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-inter text-[12px] text-crimson hover:underline w-fit"
                  >
                    {event.location}
                  </a>
                )}
                {event.description && (
                  <p className="font-inter text-[14px] text-ink-muted mt-1 leading-relaxed">{event.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import { createClient } from '@/lib/supabase/server'
import RecruitmentClient from '@/components/admin/RecruitmentClient'
import EventsAdminClient from '@/components/admin/EventsAdminClient'

export default async function RecruitmentPage() {
  const supabase = await createClient()

  const [{ data: submissions }, { data: events }] = await Promise.all([
    supabase.from('pnm_submissions').select('*').order('submitted_at', { ascending: false }),
    supabase.from('rush_events').select('*').order('date', { ascending: true }),
  ])

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-12">

      {/* Rush Events */}
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-serif text-[#570000] font-semibold">Rush Events</h1>
          <p className="text-gray-500 text-sm mt-1">Manage the events shown on the recruitment page. Only published events appear on the site.</p>
        </div>
        <EventsAdminClient initialEvents={events ?? []} />
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200" />

      {/* PNM Signups */}
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-serif text-[#570000] font-semibold">Recruitment Signups</h2>
          <p className="text-gray-500 text-sm mt-1">
            {submissions?.length ?? 0} total {(submissions?.length ?? 0) === 1 ? 'submission' : 'submissions'}
          </p>
        </div>
        <RecruitmentClient initialSubmissions={submissions ?? []} />
      </div>

    </div>
  )
}

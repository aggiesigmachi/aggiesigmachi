import { createServiceClient } from '@/lib/supabase/server'
import RushTeamAdminClient from '@/components/admin/RushTeamAdminClient'

export default async function RushTeamAdminPage() {
  const supabase = createServiceClient()
  const { data: members } = await supabase
    .from('rush_team')
    .select('*')
    .order('sort_order', { ascending: true })

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Rush Team</h1>
        <p className="text-gray-500 text-sm mt-1">Edit headshots, names, and Instagram handles for the recruitment page.</p>
      </div>
      <RushTeamAdminClient initialMembers={members ?? []} />
    </div>
  )
}

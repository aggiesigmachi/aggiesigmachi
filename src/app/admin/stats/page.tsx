import { createClient } from '@/lib/supabase/server'
import StatsAdminClient from '@/components/admin/StatsAdminClient'

export const CHAPTER_STAT_FIELDS = [
  { id: 'chapter_stat_brothers',          label: 'Active Brothers',         defaultValue: '133',   decimals: 0 },
  { id: 'chapter_stat_new_brothers',       label: 'New Brothers This Year',  defaultValue: '61',    decimals: 0 },
  { id: 'chapter_stat_gpa',               label: 'Chapter GPA',             defaultValue: '3.414', decimals: 3 },
  { id: 'chapter_stat_service_hours',     label: 'Service Hours',           defaultValue: '1400',  decimals: 0 },
  { id: 'chapter_stat_philanthropy_events', label: 'Philanthropy Events',   defaultValue: '5',     decimals: 0 },
  { id: 'chapter_stat_years',             label: 'Years of Excellence',     defaultValue: '50',    decimals: 0 },
]

export const DEFAULT_CAMPUS_STATS = [
  { value: 5,  label: 'Student Senate Members'      },
  { value: 6,  label: '1879 Ambassadors'             },
  { value: 1,  label: 'Maroon Coat'                  },
  { value: 10, label: 'TRIP Members'                 },
  { value: 3,  label: 'Aggies on Wall Street'        },
  { value: 5,  label: 'Business Honors Students'     },
  { value: 7,  label: 'IFC LEAD Members'             },
  { value: 2,  label: 'IFC JBoard Members'           },
  { value: 2,  label: 'Student Fees Advisory Board'  },
]

export default async function StatsAdminPage() {
  const supabase = await createClient()
  const { data: blocks } = await supabase
    .from('content_blocks')
    .select('id, value')

  const contentMap: Record<string, string> = {}
  for (const block of blocks ?? []) {
    contentMap[block.id] = typeof block.value === 'string' ? block.value : JSON.stringify(block.value)
  }

  let campusStats = DEFAULT_CAMPUS_STATS
  if (contentMap['campus_stats']) {
    try {
      const parsed = JSON.parse(contentMap['campus_stats'])
      if (Array.isArray(parsed)) campusStats = parsed
    } catch {}
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Chapter Stats</h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage all numbers and stats displayed across the website. Changes appear immediately.
        </p>
      </div>
      <StatsAdminClient
        chapterFields={CHAPTER_STAT_FIELDS}
        initialContent={contentMap}
        initialCampusStats={campusStats}
      />
    </div>
  )
}

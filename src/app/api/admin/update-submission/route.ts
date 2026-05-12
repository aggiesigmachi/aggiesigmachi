import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { requireApiAdmin } from '@/lib/security/admin-api'

const schema = z.object({
  id: z.string().uuid(),
  category: z.enum(['good', 'bad', 'going_to_bid', 'bidded']).nullable().optional(),
  bid_date: z.string().date().nullable().optional(),
  bid_status: z.enum(['accepted', 'denied', 'still_deciding']).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
}).refine(
  data => ['category', 'bid_date', 'bid_status', 'notes'].some(key => key in data),
  { message: 'No update fields provided.' }
)

export async function PATCH(req: NextRequest) {
  const admin = await requireApiAdmin(['exec', 'rush_chair'])
  if ('error' in admin) return admin.error

  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const { id, ...updates } = parsed.data
  const serviceClient = createServiceClient()
  const { data, error } = await serviceClient
    .from('pnm_submissions')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) {
    return NextResponse.json({ error: 'Unable to update submission.' }, { status: 500 })
  }

  return NextResponse.json({ submission: data })
}

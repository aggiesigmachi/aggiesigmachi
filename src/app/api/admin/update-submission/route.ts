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

  const { id, ...rawUpdates } = parsed.data
  const updates = Object.fromEntries(
    Object.entries(rawUpdates).filter(([, value]) => value !== undefined)
  )

  // Current production databases may not have the optional bid tracking columns yet.
  // A plain category move must not fail because bid_date/bid_status are absent.
  if (updates.bid_date === null) delete updates.bid_date
  if (updates.bid_status === null) delete updates.bid_status

  const serviceClient = createServiceClient()
  const { data, error } = await serviceClient
    .from('pnm_submissions')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) {
    console.error('Unable to update PNM submission:', error.message)
    if (error.code === '23514' && error.message.includes('pnm_submissions_category_check')) {
      return NextResponse.json({
        error: 'The recruitment pipeline database constraint needs to be updated before using this status.',
      }, { status: 500 })
    }
    return NextResponse.json({ error: 'Unable to update submission.' }, { status: 500 })
  }

  return NextResponse.json({ submission: data })
}

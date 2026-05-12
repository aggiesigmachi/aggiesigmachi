import { createServiceClient } from '@/lib/supabase/server'
import { requireApiAdmin } from '@/lib/security/admin-api'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  id: z.string().uuid(),
})

export async function DELETE(req: NextRequest) {
  const admin = await requireApiAdmin(['exec', 'rush_chair'])
  if ('error' in admin) return admin.error

  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })

  const serviceClient = createServiceClient()
  const { error } = await serviceClient.from('pnm_submissions').delete().eq('id', parsed.data.id)
  if (error) return NextResponse.json({ error: 'Unable to delete submission.' }, { status: 500 })

  return NextResponse.json({ success: true })
}

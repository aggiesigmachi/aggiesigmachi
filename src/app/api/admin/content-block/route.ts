import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiAdmin } from '@/lib/security/admin-api'
import { createServiceClient } from '@/lib/supabase/server'

const schema = z.object({
  id: z.string().trim().regex(/^[a-zA-Z0-9_-]+$/).max(120),
  value: z.string().max(250000),
})

export async function PUT(req: NextRequest) {
  const admin = await requireApiAdmin(['exec', 'pr'])
  if ('error' in admin) return admin.error

  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const serviceClient = createServiceClient()
  const { error } = await serviceClient
    .from('content_blocks')
    .upsert({
      id: parsed.data.id,
      value: parsed.data.value,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    return NextResponse.json({ error: 'Unable to save content.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

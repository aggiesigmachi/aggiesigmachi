import { createServiceClient } from '@/lib/supabase/server'
import { requireApiAdmin } from '@/lib/security/admin-api'
import { NextResponse } from 'next/server'

export async function DELETE() {
  const admin = await requireApiAdmin('exec')
  if ('error' in admin) return admin.error

  const serviceClient = createServiceClient()
  const { error } = await serviceClient
    .from('pnm_submissions')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (error) return NextResponse.json({ error: 'Unable to clear submissions.' }, { status: 500 })

  return NextResponse.json({ success: true })
}

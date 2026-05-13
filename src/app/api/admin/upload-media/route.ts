import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiAdmin } from '@/lib/security/admin-api'
import { createServiceClient } from '@/lib/supabase/server'

const schema = z.object({
  path: z.string()
    .trim()
    .max(180)
    .regex(/^(?!.*\.\.)[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$/),
})

export async function POST(req: NextRequest) {
  const admin = await requireApiAdmin(['exec', 'pr', 'rush_chair'])
  if ('error' in admin) return admin.error

  const formData = await req.formData()
  const parsed = schema.safeParse({ path: formData.get('path') })
  const file = formData.get('file')

  if (!parsed.success || !(file instanceof File)) {
    return NextResponse.json({ error: 'Invalid upload.' }, { status: 400 })
  }

  if (file.size > 25 * 1024 * 1024) {
    return NextResponse.json({ error: 'File is too large.' }, { status: 413 })
  }

  const serviceClient = createServiceClient()
  const { error } = await serviceClient.storage
    .from('site-media')
    .upload(parsed.data.path, file, {
      upsert: true,
      contentType: file.type || undefined,
    })

  if (error) {
    return NextResponse.json({ error: 'Unable to upload media.' }, { status: 500 })
  }

  const { data } = serviceClient.storage.from('site-media').getPublicUrl(parsed.data.path)
  return NextResponse.json({ publicUrl: data.publicUrl })
}

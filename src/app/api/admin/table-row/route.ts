import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireApiAdmin } from '@/lib/security/admin-api'
import { createServiceClient } from '@/lib/supabase/server'
import type { AdminRole } from '@/lib/security/admin'

type TableName = keyof typeof TABLES

const TABLES = {
  rush_events: {
    roles: ['exec', 'rush_chair'] as AdminRole[],
    fields: ['title', 'description', 'date', 'end_date', 'location', 'is_published'],
  },
  rush_team: {
    roles: ['exec', 'rush_chair'] as AdminRole[],
    fields: ['name', 'position', 'location', 'instagram', 'image_url', 'sort_order'],
  },
  news_articles: {
    roles: ['exec', 'pr'] as AdminRole[],
    fields: ['title', 'slug', 'excerpt', 'body', 'image_url', 'published_date', 'is_published', 'updated_at'],
  },
  brothers: {
    roles: ['exec'] as AdminRole[],
    fields: ['name', 'role', 'pledge_class', 'major', 'hometown', 'image_path'],
  },
} as const

const rowSchema = z.object({
  table: z.enum(['rush_events', 'rush_team', 'news_articles', 'brothers']),
  action: z.enum(['insert', 'update', 'delete', 'bulkOrder']),
  id: z.string().uuid().optional(),
  values: z.record(z.string(), z.unknown()).optional(),
  rows: z.array(z.object({ id: z.string().uuid(), sort_order: z.number().int().min(0) })).optional(),
})

function sanitizeValues(table: TableName, values: Record<string, unknown> = {}) {
  const allowed = new Set<string>(TABLES[table].fields)
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => allowed.has(key))
  )
}

export async function POST(req: NextRequest) {
  const parsed = rowSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const { table, action, id, rows } = parsed.data
  const admin = await requireApiAdmin(TABLES[table].roles)
  if ('error' in admin) return admin.error

  const serviceClient = createServiceClient()

  if (action === 'bulkOrder') {
    if (table !== 'rush_team' || !rows?.length) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    }

    const results = await Promise.all(
      rows.map(row => serviceClient
        .from('rush_team')
        .update({ sort_order: row.sort_order })
        .eq('id', row.id)
      )
    )

    if (results.some(result => result.error)) {
      return NextResponse.json({ error: 'Unable to save order.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  }

  if (action === 'delete') {
    if (!id) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    const { error } = await serviceClient.from(table).delete().eq('id', id)
    if (error) return NextResponse.json({ error: 'Unable to delete row.' }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  const values = sanitizeValues(table, parsed.data.values)
  if (!Object.keys(values).length) {
    return NextResponse.json({ error: 'No fields to save.' }, { status: 400 })
  }

  if (action === 'insert') {
    const { data, error } = await serviceClient.from(table).insert(values).select().single()
    if (error) return NextResponse.json({ error: 'Unable to create row.' }, { status: 500 })
    return NextResponse.json({ row: data })
  }

  if (action === 'update') {
    if (!id) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    const { data, error } = await serviceClient.from(table).update(values).eq('id', id).select().single()
    if (error) return NextResponse.json({ error: 'Unable to update row.' }, { status: 500 })
    return NextResponse.json({ row: data })
  }

  return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
}

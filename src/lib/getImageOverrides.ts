import { createServiceClient } from '@/lib/supabase/server'

export async function getImageOverrides(ids: string[]): Promise<Record<string, string>> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('content_blocks')
    .select('id, value')
    .in('id', ids)

  const overrides: Record<string, string> = {}
  for (const b of data ?? []) {
    if (typeof b.value === 'string') overrides[b.id] = b.value
  }
  return overrides
}

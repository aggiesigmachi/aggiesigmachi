import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export type AdminRole = 'admin' | 'exec' | 'rush_chair' | 'pr' | 'owner'

const ADMIN_ROLES: AdminRole[] = ['admin', 'exec', 'rush_chair', 'pr', 'owner']

export function parseEmailAllowlist(value = process.env.ADMIN_EMAIL_ALLOWLIST ?? '') {
  return value
    .split(',')
    .map(email => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isAllowedAdminEmail(email?: string | null) {
  if (!email) return false
  const allowlist = parseEmailAllowlist()
  return allowlist.length > 0 && allowlist.includes(email.toLowerCase())
}

export function parseOwnerEmails(value = process.env.ADMIN_OWNER_EMAILS ?? '') {
  return value
    .split(',')
    .map(email => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isOwnerEmail(email?: string | null) {
  if (!email) return false
  return parseOwnerEmails().includes(email.toLowerCase())
}

export function isAdminRole(role?: string | null): role is AdminRole {
  return ADMIN_ROLES.includes(role as AdminRole)
}

export function canAccessAdminPath(role: AdminRole, pathname: string) {
  if (role === 'owner' || role === 'admin' || role === 'exec') return true

  if (role === 'pr') {
    return (
      pathname === '/admin' ||
      pathname.startsWith('/admin/stats') ||
      pathname.startsWith('/admin/content') ||
      pathname.startsWith('/admin/media') ||
      pathname.startsWith('/admin/news')
    )
  }

  if (role === 'rush_chair') {
    return (
      pathname === '/admin' ||
      pathname.startsWith('/admin/recruitment') ||
      pathname.startsWith('/admin/rush-team')
    )
  }

  return false
}

export async function getAdminProfile(userId: string, email?: string | null) {
  const serviceClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Check profiles table FIRST — a profile row is the source of truth for access
  const { data } = await serviceClient
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()

  if (data && isAdminRole(data.role)) return { role: data.role }

  // Check pending invites — auto-provision profile on first sign-in
  if (email) {
    const { data: invite } = await serviceClient
      .from('admin_invites')
      .select('role')
      .eq('email', email.toLowerCase())
      .maybeSingle()

    if (invite && isAdminRole(invite.role)) {
      await serviceClient.from('profiles').upsert({ id: userId, role: invite.role })
      await serviceClient.from('admin_invites').delete().eq('email', email.toLowerCase())
      return { role: invite.role }
    }
  }

  // Bootstrap owner access only for explicitly configured owners. Routine admin
  // access must come from a profiles row or a pending invite.
  if (isOwnerEmail(email)) return { role: 'owner' as AdminRole }

  return null
}

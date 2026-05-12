import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { type AdminRole, getAdminProfile } from '@/lib/security/admin'

const SUPER_ADMIN_ROLES: AdminRole[] = ['owner', 'admin']

export async function requireApiAdmin(requiredRole?: AdminRole | AdminRole[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const profile = await getAdminProfile(user.id, user.email)
  if (!profile) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const allowed = Array.isArray(requiredRole)
    ? requiredRole.includes(profile.role) || SUPER_ADMIN_ROLES.includes(profile.role)
    : requiredRole
      ? profile.role === requiredRole || SUPER_ADMIN_ROLES.includes(profile.role)
      : true

  if (!allowed) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { user, role: profile.role }
}

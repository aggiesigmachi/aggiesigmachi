import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { type AdminRole, getAdminProfile } from '@/lib/security/admin'

const SUPER_ADMIN_ROLES: AdminRole[] = ['owner', 'admin']

export async function requireAdmin(requiredRole?: AdminRole | AdminRole[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await getAdminProfile(user.id, user.email)
  if (!profile) redirect('/unauthorized')

  const allowed = Array.isArray(requiredRole)
    ? requiredRole.includes(profile.role) || SUPER_ADMIN_ROLES.includes(profile.role)
    : requiredRole
      ? profile.role === requiredRole || SUPER_ADMIN_ROLES.includes(profile.role)
      : true

  if (!allowed) redirect('/unauthorized')

  return { user, role: profile.role }
}

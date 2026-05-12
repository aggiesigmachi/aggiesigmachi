import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/security/admin-server'
import { parseOwnerEmails } from '@/lib/security/admin'
import { createServiceClient } from '@/lib/supabase/server'
import AccessClient from '@/components/admin/AccessClient'

export default async function AccessPage() {
  const { role } = await requireAdmin()
  if (!['owner', 'exec', 'admin'].includes(role)) redirect('/unauthorized')

  const serviceClient = createServiceClient()

  const [{ data: profiles }, { data: { users } }, { data: invites }] = await Promise.all([
    serviceClient.from('profiles').select('id, role'),
    serviceClient.auth.admin.listUsers({ perPage: 1000 }),
    serviceClient.from('admin_invites').select('email, role').order('created_at', { ascending: true }),
  ])

  const ownerEmails = parseOwnerEmails()

  const usersWithRoles = (profiles ?? []).map(p => {
    const authUser = users.find(u => u.id === p.id)
    return { id: p.id as string, email: authUser?.email ?? '(unknown)', role: p.role as string, pending: false as const }
  }).sort((a, b) => {
    const order = ['owner', 'admin', 'exec', 'pr', 'rush_chair']
    return order.indexOf(a.role) - order.indexOf(b.role)
  })

  // Ensure both owner emails always appear, even if no profile row exists yet
  for (const ownerEmail of ownerEmails) {
    if (!usersWithRoles.some(u => u.email.toLowerCase() === ownerEmail.toLowerCase())) {
      const authUser = users.find(u => u.email?.toLowerCase() === ownerEmail.toLowerCase())
      usersWithRoles.unshift({
        id: authUser?.id ?? ownerEmail,
        email: ownerEmail,
        role: 'owner',
        pending: false as const,
      })
    }
  }

  const pendingInvites = (invites ?? []).map(i => ({
    id: null as null, email: i.email as string, role: i.role as string, pending: true as const,
  }))

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Admin Access</h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage who can access this portal and what they can see. Add anyone by email — pending invites activate automatically when they sign in.
        </p>
      </div>
      <AccessClient initialUsers={usersWithRoles} initialInvites={pendingInvites} ownerEmails={ownerEmails} />
    </div>
  )
}

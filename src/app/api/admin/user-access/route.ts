import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getAdminProfile, isAdminRole, isOwnerEmail } from '@/lib/security/admin'
import { getSiteOrigin } from '@/lib/security/request'
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'

const ROLE_LABELS: Record<string, string> = {
  exec: 'Exec Board', pr: 'PR', rush_chair: 'Rush Chair', owner: 'Owner', admin: 'Admin',
}

const postSchema = z.object({
  email: z.string().trim().email().max(254).transform(email => email.toLowerCase()),
  role: z.string().refine(isAdminRole, 'Invalid role'),
})

const deleteSchema = z.object({
  userId: z.string().uuid().optional().nullable(),
  email: z.string().trim().email().max(254).transform(email => email.toLowerCase()),
  pending: z.boolean().optional(),
})

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function sendInviteEmail(toEmail: string, role: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return // Skip silently if not configured

  const resend = new Resend(apiKey)
  const roleLabel = escapeHtml(ROLE_LABELS[role] ?? role)
  const safeToEmail = escapeHtml(toEmail)
  const loginUrl = escapeHtml(`${getSiteOrigin()}/login?next=${encodeURIComponent('/admin/recruitment')}`)

  await resend.emails.send({
    from:    'Sigma Chi Portal <onboarding@resend.dev>',
    to:      toEmail,
    subject: 'You have been invited to the Sigma Chi Admin Portal',
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#201a1a">
        <img src="https://sigma-chi-tamu.com/images/logo.png" alt="Sigma Chi" style="width:56px;height:56px;border-radius:50%;margin-bottom:24px" />
        <h1 style="font-size:22px;font-weight:700;margin:0 0 8px">You've been invited</h1>
        <p style="color:#5a413d;margin:0 0 24px">
          You have been granted <strong>${roleLabel}</strong> access to the
          Eta Upsilon Chapter admin portal.
        </p>
        <a href="${loginUrl}"
           style="display:inline-block;background:#570000;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px">
          Sign in with Google →
        </a>
        <p style="color:#8e706c;font-size:12px;margin-top:32px">
          Sign in using the Google account associated with <strong>${safeToEmail}</strong>.
          If you were not expecting this, you can ignore this email.
        </p>
        <p style="color:#8e706c;font-size:12px;margin:0">
          — Sigma Chi Eta Upsilon · Texas A&M
        </p>
      </div>
    `,
  })
}

async function verifyAccess() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const profile = await getAdminProfile(user.id, user.email)
  if (!profile) return null
  const canManage = ['owner', 'exec', 'admin'].includes(profile.role)
  return canManage ? { user, role: profile.role } : null
}

// POST — add or update a user's role by email
export async function POST(req: NextRequest) {
  const caller = await verifyAccess()
  if (!caller) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = postSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })

  const { email, role } = parsed.data

  if (role === 'owner' && caller.role !== 'owner') {
    return NextResponse.json({ error: 'Only an owner can grant owner access.' }, { status: 403 })
  }

  if (isOwnerEmail(email) && role !== 'owner') {
    return NextResponse.json({ error: "Cannot change the owner's role." }, { status: 403 })
  }

  const serviceClient = createServiceClient()

  // Find user by email via auth admin API
  const { data: { users }, error: listErr } = await serviceClient.auth.admin.listUsers({ perPage: 1000 })
  if (listErr) return NextResponse.json({ error: 'Unable to update access.' }, { status: 500 })

  const targetUser = users.find(u => u.email?.toLowerCase() === email)

  if (!targetUser) {
    // User hasn't signed in yet — store as a pending invite and email them
    const { error: inviteErr } = await serviceClient
      .from('admin_invites')
      .upsert({ email, role }, { onConflict: 'email' })
    if (inviteErr) return NextResponse.json({ error: 'Unable to update access.' }, { status: 500 })
    await sendInviteEmail(email, role)
    return NextResponse.json({ success: true, id: null, email, role, pending: true })
  }

  // User exists — upsert their profile directly and notify them
  const { error: upsertErr } = await serviceClient
    .from('profiles')
    .upsert({ id: targetUser.id, role }, { onConflict: 'id' })

  if (upsertErr) return NextResponse.json({ error: 'Unable to update access.' }, { status: 500 })

  // Remove any existing invite for this email (no longer needed)
  await serviceClient.from('admin_invites').delete().eq('email', email)
  await sendInviteEmail(targetUser.email!, role)

  return NextResponse.json({ success: true, id: targetUser.id, email: targetUser.email, role, pending: false })
}

// DELETE — remove a user's access by their user ID
export async function DELETE(req: NextRequest) {
  const caller = await verifyAccess()
  if (!caller) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = deleteSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })

  const { userId, email, pending } = parsed.data

  if (isOwnerEmail(email)) {
    return NextResponse.json({ error: "Cannot remove the owner's access." }, { status: 403 })
  }

  const serviceClient = createServiceClient()

  if (pending || !userId) {
    // Cancel a pending invite by email
    const { error } = await serviceClient.from('admin_invites').delete().eq('email', email)
    if (error) return NextResponse.json({ error: 'Unable to remove access.' }, { status: 500 })
  } else {
    // Remove an active user's profile
    const { error } = await serviceClient.from('profiles').delete().eq('id', userId)
    if (error) return NextResponse.json({ error: 'Unable to remove access.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

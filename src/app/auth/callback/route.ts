import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/security/admin'
import { safeRedirectPath } from '@/lib/security/request'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeRedirectPath(searchParams.get('next'))

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || !(await getAdminProfile(user.id, user.email))) {
        await supabase.auth.signOut()
        return NextResponse.redirect(`${origin}/unauthorized`)
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}

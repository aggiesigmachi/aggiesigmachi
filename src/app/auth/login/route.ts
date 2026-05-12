import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'
import { safeRedirectPath } from '@/lib/security/request'

export async function GET(request: NextRequest) {
  const origin = process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SITE_URL
    ? process.env.NEXT_PUBLIC_SITE_URL
    : request.nextUrl.origin
  const redirectTo = new URL('/auth/callback', origin)
  redirectTo.searchParams.set('next', safeRedirectPath(request.nextUrl.searchParams.get('next')))

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectTo.toString(),
      queryParams: {
        prompt: 'select_account',
      },
    },
  })

  if (error || !data.url) {
    console.error('Google OAuth URL creation failed:', error)
    const loginUrl = new URL('/login', origin)
    loginUrl.searchParams.set('error', 'auth_failed')
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.redirect(data.url)
}

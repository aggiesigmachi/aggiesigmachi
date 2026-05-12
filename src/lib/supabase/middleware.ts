import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { canAccessAdminPath, getAdminProfile } from '@/lib/security/admin'
import { getClientIp, rateLimit, rateLimitHeaders } from '@/lib/security/rate-limit'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const pathname = request.nextUrl.pathname
  const ip = getClientIp(request)

  const routeLimit = pathname.startsWith('/api/submit-interest')
    ? rateLimit(`form:${ip}`, { limit: 8, windowMs: 10 * 60_000, blockMs: 30 * 60_000 })
    : pathname.startsWith('/api/admin')
      ? rateLimit(`admin-api:${ip}`, { limit: 60, windowMs: 60_000, blockMs: 5 * 60_000 })
    : pathname.startsWith('/auth') || pathname.startsWith('/login')
      ? rateLimit(`auth:${ip}`, { limit: 30, windowMs: 10 * 60_000, blockMs: 10 * 60_000 })
      : pathname.startsWith('/admin')
        ? rateLimit(`admin:${ip}`, { limit: 120, windowMs: 60_000, blockMs: 5 * 60_000 })
        : null

  if (routeLimit && !routeLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: rateLimitHeaders(routeLimit) }
    )
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && pathname.startsWith('/admin')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  if (user && pathname.startsWith('/admin')) {
    const profile = await getAdminProfile(user.id, user.email)
    if (!profile || !canAccessAdminPath(profile.role, pathname)) {
      const url = request.nextUrl.clone()
      url.pathname = '/unauthorized'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

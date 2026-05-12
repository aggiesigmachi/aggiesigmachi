type Bucket = {
  count: number
  resetAt: number
  blockedUntil?: number
}

type RateLimitOptions = {
  limit: number
  windowMs: number
  blockMs?: number
}

const buckets = new Map<string, Bucket>()

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return (
    forwardedFor ||
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    'unknown'
  )
}

export function rateLimit(key: string, options: RateLimitOptions) {
  const now = Date.now()
  const existing = buckets.get(key)

  if (existing?.blockedUntil && existing.blockedUntil > now) {
    return {
      allowed: false,
      retryAfter: Math.ceil((existing.blockedUntil - now) / 1000),
      remaining: 0,
    }
  }

  if (!existing || existing.resetAt <= now) {
    const next = { count: 1, resetAt: now + options.windowMs }
    buckets.set(key, next)
    return {
      allowed: true,
      retryAfter: 0,
      remaining: Math.max(0, options.limit - 1),
    }
  }

  existing.count += 1

  if (existing.count > options.limit) {
    if (options.blockMs) existing.blockedUntil = now + options.blockMs
    return {
      allowed: false,
      retryAfter: Math.ceil(((existing.blockedUntil ?? existing.resetAt) - now) / 1000),
      remaining: 0,
    }
  }

  return {
    allowed: true,
    retryAfter: 0,
    remaining: Math.max(0, options.limit - existing.count),
  }
}

export function rateLimitHeaders(result: ReturnType<typeof rateLimit>) {
  const headers = new Headers()
  headers.set('X-RateLimit-Remaining', String(result.remaining))
  if (!result.allowed) headers.set('Retry-After', String(result.retryAfter))
  return headers
}

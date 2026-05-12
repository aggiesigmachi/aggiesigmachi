export function getTrustedOrigins() {
  return [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.NODE_ENV !== 'production' ? 'http://localhost:3000' : undefined,
    process.env.NODE_ENV !== 'production' ? 'http://localhost:3001' : undefined,
  ].filter(Boolean) as string[]
}

export function isTrustedOrigin(origin: string | null) {
  if (!origin) return process.env.NODE_ENV !== 'production'
  return getTrustedOrigins().includes(origin)
}

export function safeRedirectPath(value: string | null, fallback = '/admin') {
  if (!value) return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  if (value.startsWith('/auth') || value.startsWith('/login')) return fallback
  return value
}

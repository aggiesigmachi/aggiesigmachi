export const DEFAULT_PRODUCTION_ORIGIN = 'https://aggiesigmachi.vercel.app'

export function getSiteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_PRODUCTION_ORIGIN
}

function originVariants(origin?: string) {
  if (!origin) return []
  try {
    const url = new URL(origin)
    const variants = [url.origin]
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.replace(/^www\./, '')
      variants.push(url.origin)
    } else {
      url.hostname = `www.${url.hostname}`
      variants.push(url.origin)
    }
    return variants
  } catch {
    return [origin]
  }
}

export function getTrustedOrigins() {
  return [
    ...originVariants(getSiteOrigin()),
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    ...(process.env.TRUSTED_ORIGINS ?? '')
      .split(',')
      .flatMap(origin => originVariants(origin.trim()))
      .filter(Boolean),
    process.env.NODE_ENV !== 'production' ? 'http://localhost:3000' : undefined,
    process.env.NODE_ENV !== 'production' ? 'http://localhost:3001' : undefined,
  ].filter(Boolean) as string[]
}

function isTrustedDevelopmentOrigin(origin: string) {
  try {
    const { hostname, protocol } = new URL(origin)
    if (protocol !== 'http:' && protocol !== 'https:') return false
    if (hostname === 'localhost' || hostname === '127.0.0.1') return true
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true
    if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true
    return false
  } catch {
    return false
  }
}

export function isTrustedOrigin(origin: string | null) {
  if (!origin) return process.env.NODE_ENV !== 'production'
  if (process.env.NODE_ENV !== 'production' && isTrustedDevelopmentOrigin(origin)) return true
  return getTrustedOrigins().includes(origin)
}

export function safeRedirectPath(value: string | null, fallback = '/admin') {
  if (!value) return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  if (value.startsWith('/auth') || value.startsWith('/login')) return fallback
  return value
}

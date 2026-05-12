import type { NextConfig } from 'next'

const SUPABASE_HOST = 'kylhbgwksdgzlehzekdi.supabase.co'
const isProduction = process.env.NODE_ENV === 'production'

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' ${isProduction ? '' : "'unsafe-eval'"} https://accounts.google.com https://maps.googleapis.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: blob: https://${SUPABASE_HOST} https://lh3.googleusercontent.com https://maps.gstatic.com https://maps.googleapis.com;
  media-src 'self' https://${SUPABASE_HOST};
  connect-src 'self' https://${SUPABASE_HOST} https://accounts.google.com https://api.resend.com https://maps.googleapis.com;
  frame-src https://accounts.google.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  ${isProduction ? 'upgrade-insecure-requests;' : ''}
`.replace(/\n/g, ' ').trim()

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.199'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',     value: 'nosniff' },
          { key: 'X-Frame-Options',             value: 'DENY' },
          { key: 'Referrer-Policy',             value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',          value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          { key: 'Cross-Origin-Opener-Policy',  value: 'same-origin' },
          { key: 'Strict-Transport-Security',   value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          { key: 'Content-Security-Policy',     value: ContentSecurityPolicy },
        ],
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: SUPABASE_HOST,
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
}

export default nextConfig

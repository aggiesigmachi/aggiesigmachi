import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Serif } from 'next/font/google'
import './globals.css'
import LoadingScreen from '@/components/LoadingScreen'
import NavbarWrapper from '@/components/NavbarWrapper'
import { getSiteOrigin } from '@/lib/security/request'
import { createServiceClient } from '@/lib/supabase/server'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  variable: '--font-noto-serif',
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

async function getBranding() {
  try {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('content_blocks')
      .select('id, value')
      .in('id', ['site_logo_url', 'site_favicon_url'])
    const map: Record<string, string> = {}
    for (const b of data ?? []) map[b.id] = typeof b.value === 'string' ? b.value : ''
    return map
  } catch {
    return {}
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getBranding()
  const faviconUrl = branding['site_favicon_url'] || '/favicon.svg'
  const isSvg = faviconUrl.endsWith('.svg')

  return {
    metadataBase: new URL(getSiteOrigin()),
    title: 'Sigma Chi — Texas A&M | Brotherhood Without Compromise',
    description:
      'Sigma Chi Fraternity at Texas A&M University. Building men of character, scholarship, and leadership since 1855.',
    icons: {
      icon: faviconUrl && faviconUrl !== '/favicon.svg'
        ? [{ url: faviconUrl, type: isSvg ? 'image/svg+xml' : 'image/png', sizes: 'any' }]
        : [
            { url: '/favicon.ico',        sizes: 'any' },
            { url: '/favicon-16x16.png',  type: 'image/png', sizes: '16x16'  },
            { url: '/favicon-32x32.png',  type: 'image/png', sizes: '32x32'  },
            { url: '/favicon-512x512.png',type: 'image/png', sizes: '512x512'},
          ],
      shortcut: [faviconUrl && faviconUrl !== '/favicon.svg' ? faviconUrl : '/favicon.ico'],
      apple:    [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
      other: [
        { rel: 'android-chrome', url: '/android-chrome-192x192.png', sizes: '192x192' },
        { rel: 'android-chrome', url: '/android-chrome-512x512.png', sizes: '512x512' },
      ],
    },
    openGraph: {
      title: 'Sigma Chi — Texas A&M',
      description: 'Brotherhood Without Compromise.',
      images: ['/images/hero.jpg'],
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const branding = await getBranding()
  const logoUrl = branding['site_logo_url'] || '/images/logo.png'

  return (
    <html lang="en" className={`${inter.variable} ${notoSerif.variable}`}>
      <body className="font-inter bg-crimson text-ink antialiased">
        <LoadingScreen>
          <NavbarWrapper logoUrl={logoUrl} />
          {children}
        </LoadingScreen>
      </body>
    </html>
  )
}

import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Serif } from 'next/font/google'
import './globals.css'
import LoadingScreen from '@/components/LoadingScreen'
import NavbarWrapper from '@/components/NavbarWrapper'
import { getSiteOrigin } from '@/lib/security/request'

/*
  Font strategy (DESIGN.md):
  - Noto Serif: headlines, editorial authority, tight tracking at bold weights
  - Inter: body copy, UI labels, functional text

  next/font self-hosts at build time — no external Google Fonts request at runtime.
  `variable` injects a CSS custom property on <html> that Tailwind's @theme references:
    --font-serif: var(--font-noto-serif) → .font-serif utility class
*/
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

// Explicit viewport prevents iOS Safari from rendering at a desktop viewport width
// and then scaling down, which causes tiny text and ignores breakpoints entirely.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: 'Sigma Chi — Texas A&M | Brotherhood Without Compromise',
  description:
    'Sigma Chi Fraternity at Texas A&M University. Building men of character, scholarship, and leadership since 1855.',
  openGraph: {
    title: 'Sigma Chi — Texas A&M',
    description: 'Brotherhood Without Compromise.',
    images: ['/images/hero.jpg'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /*
      Both font variables applied to <html> so every component can access them.
      Body defaults:
        font-inter   = Inter as the functional workhorse (DESIGN.md)
        bg-cream     = #fff8f7 creamy off-white — the page's base surface (DESIGN.md)
        text-ink     = #201a1a — high-readability dark neutral (DESIGN.md)
        antialiased  = sub-pixel rendering for crisp type
    */
    <html lang="en" className={`${inter.variable} ${notoSerif.variable}`}>
      <body className="font-inter bg-crimson text-ink antialiased">
        <LoadingScreen>
          <NavbarWrapper />
          {children}
        </LoadingScreen>
      </body>
    </html>
  )
}

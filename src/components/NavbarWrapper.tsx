'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'

const HIDDEN_ROUTES = ['/admin', '/login', '/unauthorized', '/auth']

export default function NavbarWrapper({ logoUrl }: { logoUrl?: string }) {
  const pathname = usePathname()
  const hidden = HIDDEN_ROUTES.some(route => pathname.startsWith(route))
  if (hidden) return null
  return <Navbar logoUrl={logoUrl} />
}

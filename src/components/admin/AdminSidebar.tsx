'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

const NAV_ITEMS = [
  { href: '/admin',             label: 'Dashboard',   icon: '⬡', roles: ['exec', 'rush_chair', 'pr', 'owner', 'admin'] },
  { href: '/admin/stats',       label: 'Stats',       icon: '◇', roles: ['exec', 'pr', 'owner', 'admin'] },
  { href: '/admin/content',     label: 'Content',     icon: '◉', roles: ['exec', 'pr', 'owner', 'admin'] },
  { href: '/admin/media',       label: 'Media',       icon: '◪', roles: ['exec', 'pr', 'owner', 'admin'] },
  { href: '/admin/news',        label: 'News',        icon: '◷', roles: ['exec', 'pr', 'owner', 'admin'] },
  { href: '/admin/rush-team',   label: 'Rush Team',   icon: '◈', roles: ['exec', 'rush_chair', 'owner', 'admin'] },
  { href: '/admin/recruitment', label: 'Recruitment', icon: '✦', roles: ['exec', 'rush_chair', 'owner', 'admin'] },
  { href: '/admin/access',      label: 'Access',      icon: '◎', roles: ['exec', 'owner', 'admin'] },
]

const ROLE_LABELS: Record<string, string> = {
  owner:      'Owner',
  admin:      'Admin',
  exec:       'Exec Board',
  pr:         'PR',
  rush_chair: 'Rush Chair',
}

export default function AdminSidebar({ role, userEmail }: { role: string; userEmail: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(role))

  async function handleSignOut() {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-56 shrink-0 bg-[#570000] h-screen sticky top-0 flex flex-col py-6 px-4 gap-6 overflow-y-auto">
      <div className="flex flex-col items-center gap-2 pb-4 border-b border-white/10">
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold">
          ΣΧ
        </div>
        <span className="text-white/60 text-[10px] font-medium tracking-wider uppercase">Chapter Portal</span>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {visibleItems.map(item => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-white/15 text-white font-medium'
                  : 'text-white/60 hover:text-white hover:bg-white/10',
              ].join(' ')}
            >
              <span className="text-[12px]">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <p className="text-white/[0.12] text-[9px] tracking-[0.2em] uppercase px-1 text-center select-none hover:text-white/30 transition-colors duration-500 cursor-default">
        crafted by thomas pham · f23
      </p>

      <div className="border-t border-white/10 pt-4 flex flex-col gap-3">
        <p className="text-white/40 text-[10px] truncate px-1">{userEmail}</p>
        <p className="text-white/50 text-[10px] uppercase tracking-wider px-1 font-semibold">
          {ROLE_LABELS[role] ?? role}
        </p>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="text-left text-white/50 hover:text-white text-xs px-1 transition-colors"
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
  )
}

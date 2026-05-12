import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import logoImg from '../assets/Components/Logo.png'

const NAV_LINKS = ['About', 'Brotherhood', 'Philanthropy', 'Recruitment']

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'backdrop-blur-xl bg-black/65 border-b border-white/10 shadow-[0_1px_0_rgba(255,255,255,0.04)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">

        {/* Logo */}
        <a href="#" className="flex items-center gap-3 cursor-pointer group">
          <img
            src={logoImg}
            alt="Sigma Chi crest"
            className="h-8 md:h-10 w-auto object-contain"
          />
          <span className="font-garamond text-white text-lg md:text-xl font-semibold tracking-wide hidden sm:block group-hover:text-gold transition-colors duration-200">
            Sigma Chi
          </span>
        </a>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(link => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-white/60 hover:text-white text-[11px] tracking-[0.22em] uppercase font-medium transition-colors duration-200 cursor-pointer"
            >
              {link}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <a
          href="#rush"
          className="hidden md:inline-flex items-center px-6 py-2.5 bg-gold text-black text-[11px] font-bold tracking-[0.22em] uppercase hover:bg-gold-light transition-colors duration-200 cursor-pointer"
        >
          Rush
        </a>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(o => !o)}
          aria-label="Toggle menu"
          className="md:hidden flex flex-col gap-1.5 p-2 cursor-pointer"
        >
          <span className={`block w-6 h-px bg-white transition-all duration-200 ${mobileOpen ? 'rotate-45 translate-y-2.5' : ''}`} />
          <span className={`block w-6 h-px bg-white transition-all duration-200 ${mobileOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-px bg-white transition-all duration-200 ${mobileOpen ? '-rotate-45 -translate-y-2.5' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="md:hidden backdrop-blur-xl bg-black/85 border-t border-white/10 px-6 py-6 flex flex-col gap-4"
        >
          {NAV_LINKS.map(link => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              onClick={() => setMobileOpen(false)}
              className="text-white/70 hover:text-white text-sm tracking-[0.2em] uppercase font-medium transition-colors duration-200 cursor-pointer"
            >
              {link}
            </a>
          ))}
          <a
            href="#rush"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex justify-center px-6 py-3 bg-gold text-black text-sm font-bold tracking-[0.2em] uppercase cursor-pointer"
          >
            Rush Sigma Chi
          </a>
        </motion.div>
      )}
    </motion.nav>
  )
}

import { motion } from 'framer-motion'
import heroImg from '../assets/hero.png'
import StatCard from './StatCard'

const STATS = [
  { value: '1855',   label: 'Founded',      description: 'A legacy of excellence'     },
  { value: '50+',    label: 'Brothers',     description: 'Active chapter members'     },
  { value: '3.42',   label: 'Chapter GPA',  description: 'Academic achievement'       },
  { value: 'Top 5%', label: 'National Rank', description: 'Among all Sigma Chi chapters' },
]

// Staggered parent — delays children by 0.12s each
const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.35 },
  },
}

// Individual item: fade up from y:32
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.25, 0.46, 0.45, 0.94] },
  },
}

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

      {/* ── Background image ── */}
      {/*
        scale-105 gives us room to pan/zoom without showing edges.
        bg-center bg-cover ensures it fills every viewport.
      */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImg})` }}
      />

      {/* ── Cinematic overlay (3 layers) ──
          Layer 1: top-to-bottom dark red gradient (core cinematic feel)
          Layer 2: left/right vignette (draws eye to center)
          Layer 3: subtle radial from center (adds depth)
      */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050000]/85 via-[#200000]/60 to-[#050000]/92" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/45" />
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse 80% 60% at 50% 40%, transparent 40%, rgba(0,0,0,0.5) 100%)'
      }} />

      {/* ── Hero content ── */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col items-center text-center px-6 md:px-10 max-w-5xl w-full pt-20 md:pt-24"
      >

        {/* Eyebrow badge */}
        <motion.div variants={fadeUp} className="mb-7 md:mb-9">
          <span className="inline-flex items-center gap-3 border border-gold/55 text-gold text-[11px] tracking-[0.35em] uppercase px-5 py-2 font-medium">
            <span className="w-4 h-px bg-gold/60" />
            Est. 1855 · Sigma Chi Fraternity
            <span className="w-4 h-px bg-gold/60" />
          </span>
        </motion.div>

        {/* Main headline
            clamp() = fluid type: 3.2rem on phones → 8rem on wide screens
            EB Garamond with tight leading for cinematic drama
        */}
        <motion.h1
          variants={fadeUp}
          className="hero-headline font-garamond text-white font-bold tracking-[-0.02em] leading-[0.9] mb-7 md:mb-9"
        >
          Brotherhood
          <br />
          <em className="text-gold not-italic">Without</em>
          <br />
          Compromise.
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={fadeUp}
          className="text-white/60 text-base md:text-lg font-light tracking-[0.02em] leading-relaxed max-w-lg mb-10 md:mb-12"
        >
          Sigma Chi cultivates men of character, scholarship, and leadership —
          a bond forged in honor that endures a lifetime.
        </motion.p>

        {/* CTA row */}
        <motion.div
          variants={fadeUp}
          className="flex items-center justify-center gap-4 flex-wrap mb-16 md:mb-20"
        >
          <a
            href="#rush"
            className="px-8 py-3.5 bg-gold text-black text-[11px] font-bold tracking-[0.25em] uppercase hover:bg-gold-light transition-all duration-200 cursor-pointer"
          >
            Rush Sigma Chi
          </a>
          <a
            href="#about"
            className="px-8 py-3.5 border border-white/30 text-white text-[11px] font-medium tracking-[0.2em] uppercase hover:border-white/60 hover:bg-white/[0.05] transition-all duration-200 cursor-pointer"
          >
            Our Story
          </a>
        </motion.div>

        {/* Stat cards row */}
        <motion.div
          variants={fadeUp}
          className="flex flex-wrap justify-center gap-3 md:gap-4 w-full"
        >
          {STATS.map(stat => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom fade-to-black */}
      <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
      >
        <span className="text-white/35 text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          className="w-px h-8 bg-gradient-to-b from-white/35 to-transparent"
        />
      </motion.div>
    </section>
  )
}

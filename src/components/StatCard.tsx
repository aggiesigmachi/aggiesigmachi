'use client'

import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'

const TILT_SPRING = { stiffness: 260, damping: 28 }

function useTilt(maxDeg = 10) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [maxDeg, -maxDeg]), TILT_SPRING)
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-maxDeg, maxDeg]), TILT_SPRING)

  return {
    rotateX,
    rotateY,
    onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
      const r = e.currentTarget.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    onMouseLeave() {
      mx.set(0)
      my.set(0)
    },
  }
}

interface StatCardProps {
  value: string
  label: string
}

export default function StatCard({ value, label }: StatCardProps) {
  const isReduced = useReducedMotion() ?? false
  const tilt = useTilt(10)

  return (
    <div
      className="flex-1 min-w-0 basis-[calc(50%-0.5rem)] sm:basis-auto sm:min-w-[200px] max-w-[320px]"
      style={isReduced ? undefined : { perspective: '800px' }}
    >
      <motion.div
        style={{
          rotateX: isReduced ? 0 : tilt.rotateX,
          rotateY: isReduced ? 0 : tilt.rotateY,
          transformStyle: isReduced ? 'flat' : 'preserve-3d',
        }}
        whileHover={{
          borderColor: 'rgba(233, 193, 118, 0.4)',
          backgroundColor: 'rgba(87, 0, 0, 0.55)',
          scale: isReduced ? 1 : 1.05,
        }}
        onMouseMove={isReduced ? undefined : tilt.onMouseMove}
        onMouseLeave={isReduced ? undefined : tilt.onMouseLeave}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-[#570000]/45 border border-[#e2bfb9]/20 rounded-[4px] px-3 sm:px-8 py-4 sm:py-7 text-center cursor-default [@media(hover:none)]:!transform-none"
      >
        <p className="font-serif text-gold-light font-bold leading-none mb-3" style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}>
          {value}
        </p>
        <p className="font-inter text-cream/90 text-[11px] sm:text-[13px] font-semibold tracking-[0.1em] sm:tracking-[0.15em] uppercase leading-snug">
          {label}
        </p>
      </motion.div>
    </div>
  )
}

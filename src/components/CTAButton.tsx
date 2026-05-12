/*
  CTAButton — Reusable, polymorphic CTA (DESIGN.md spec).

  Variants (from DESIGN.md Components > Buttons):
  ┌──────────────┬────────────────────────────────────────────────────┐
  │ primary      │ Solid Crimson (#570000) + Cream text               │
  │              │ No gradients. 4px corners. On any background.      │
  ├──────────────┼────────────────────────────────────────────────────┤
  │ secondary    │ Ghost: 1px Gold border + Gold text                 │
  │              │ Designed for light/cream backgrounds               │
  ├──────────────┼────────────────────────────────────────────────────┤
  │ ghost        │ Ghost: cream/white border + cream text             │
  │              │ Designed for dark/crimson backgrounds (hero)       │
  └──────────────┴────────────────────────────────────────────────────┘

  Shape (DESIGN.md > Shapes):
  - rounded-[4px] = 0.25rem — "Conservative and Architectural"
  - Never fully rounded (rounded-full)
  - Never gradients on primary

  Animation:
  - primary: scale(1.02) on hover — feels liftable, confirms interactability
  - secondary/ghost: no scale — lower visual hierarchy, stays flat
  - scale(0.97) on tap — physical press feedback on all variants
  - 150ms ease-out — snappy and intentional
*/
'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export interface CTAButtonProps {
  label: string
  href?: string
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'gold'
  onClick?: () => void
  className?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit' | 'reset'
}

const MotionLink = motion.create(Link)

const BASE =
  'inline-flex min-h-[44px] items-center justify-center ' +
  'font-inter text-[11px] font-semibold tracking-[0.15em] uppercase ' +
  'rounded-[4px] cursor-pointer transition-colors duration-200 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
  'text-center leading-tight whitespace-normal'

const VARIANTS: Record<NonNullable<CTAButtonProps['variant']>, string> = {
  // Solid crimson — main conversion action on any surface
  primary:
    'px-8 py-3.5 bg-crimson text-on-crimson ' +
    'hover:bg-crimson-container ' +
    'focus-visible:ring-crimson focus-visible:ring-offset-cream',

  // Gold ghost — secondary action on light/cream backgrounds
  secondary:
    'px-8 py-3.5 border border-gold text-gold bg-transparent ' +
    'hover:bg-gold/8 ' +
    'focus-visible:ring-gold focus-visible:ring-offset-cream',

  // Cream ghost — secondary action on dark/crimson backgrounds (hero)
  ghost:
    'px-8 py-3.5 border border-cream/40 text-cream bg-transparent ' +
    'hover:border-cream/70 hover:bg-cream/[0.06] ' +
    'focus-visible:ring-cream focus-visible:ring-offset-transparent',

  // Crimson outline — ghost with crimson border + crimson text, for light surfaces
  // Used for: Alumni Portal, secondary actions on cream backgrounds
  outline:
    'px-6 py-2 border border-crimson text-crimson bg-transparent ' +
    'hover:bg-crimson/[0.05] ' +
    'focus-visible:ring-crimson focus-visible:ring-offset-cream',

  // Gold fill — primary action on dark/crimson backgrounds (hero)
  // gold-light (#e9c176) fill + ink text for max contrast
  gold:
    'px-10 py-4 bg-gold-light text-ink ' +
    'hover:bg-gold-container ' +
    'focus-visible:ring-gold-light focus-visible:ring-offset-transparent',
}

const MOTION = {
  tap: { scale: 0.97 },
  transition: { duration: 0.15, ease: 'easeOut' as const },
}

export default function CTAButton({
  label,
  href,
  variant = 'primary',
  onClick,
  className = '',
  target,
  rel,
  type = 'button',
}: CTAButtonProps) {
  const cn = `${BASE} ${VARIANTS[variant]} ${className}`
  const hoverScale = variant === 'primary' ? { scale: 1.02 } : undefined

  if (href) {
    return (
      <MotionLink
        href={href}
        target={target}
        rel={rel}
        className={cn}
        whileHover={hoverScale}
        whileTap={MOTION.tap}
        transition={MOTION.transition}
      >
        {label}
      </MotionLink>
    )
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      className={cn}
      whileHover={hoverScale}
      whileTap={MOTION.tap}
      transition={MOTION.transition}
    >
      {label}
    </motion.button>
  )
}

"use client";

/*
  HeroGeometric — adapted from shape-landing-hero to match the
  Sigma Chi Institutional design system.

  Color mapping (original → Sigma Chi):
    bg-[#030303]           → bg-[#1a0000]          deep crimson-black
    from-indigo-500/[0.15] → from-[#570000]/[0.28]  brand crimson
    from-rose-500/[0.15]   → from-[#e9c176]/[0.20]  institutional gold
    from-violet-500/[0.15] → from-[#800000]/[0.22]  crimson container
    from-amber-500/[0.15]  → from-[#775a19]/[0.20]  dark gold
    from-cyan-500/[0.15]   → from-[#e9c176]/[0.14]  gold-light
    indigo/white/rose grad → gold-light/cream/gold   brand title gradient
    fill-rose-500/80       → fill-[#e9c176]/80       gold dot in badge
    bg-gradient to #030303 → bg-gradient to #1a0000  fade to page base

  Typography:
    h1 uses font-serif (Noto Serif) — matches the site's DESIGN.md spec.
*/

import { motion } from "framer-motion";
import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Floating shape ───────────────────────────────────────────────────────────

function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-white/[0.08]",
}: {
  className?: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -150, rotate: rotate - 15 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}
    >
      {/* Gentle float loop */}
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        style={{ width, height }}
        className="relative"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            "bg-gradient-to-r to-transparent",
            gradient,
            "backdrop-blur-[2px] border-2 border-white/[0.12]",
            "shadow-[0_8px_32px_0_rgba(201,168,76,0.08)]",
            "after:absolute after:inset-0 after:rounded-full",
            "after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.12),transparent_70%)]"
          )}
        />
      </motion.div>
    </motion.div>
  );
}

// ─── Main hero ────────────────────────────────────────────────────────────────

interface HeroGeometricProps {
  badge?: string;
  title1?: string;
  title2?: string;
  description?: string;
}

function HeroGeometric({
  badge = "Eta Upsilon Chapter · Texas A&M",
  title1 = "Brotherhood",
  title2 = "Without Compromise",
  description = "Sigma Chi cultivates men of character, scholarship, and leadership — a bond forged in honor that endures a lifetime.",
}: HeroGeometricProps) {
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.5 + i * 0.2,
        ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number],
      },
    }),
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#1a0000]">

      {/* Ambient crimson-gold gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#570000]/[0.12] via-transparent to-[#e9c176]/[0.06] blur-3xl" />

      {/* Floating shapes — crimson/gold palette */}
      <div className="absolute inset-0 overflow-hidden">
        <ElegantShape
          delay={0.3}
          width={600}
          height={140}
          rotate={12}
          gradient="from-[#570000]/[0.28]"
          className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
        />
        <ElegantShape
          delay={0.5}
          width={500}
          height={120}
          rotate={-15}
          gradient="from-[#e9c176]/[0.20]"
          className="right-[-5%] md:right-[0%] top-[70%] md:top-[75%]"
        />
        <ElegantShape
          delay={0.4}
          width={300}
          height={80}
          rotate={-8}
          gradient="from-[#800000]/[0.22]"
          className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]"
        />
        <ElegantShape
          delay={0.6}
          width={200}
          height={60}
          rotate={20}
          gradient="from-[#775a19]/[0.20]"
          className="right-[15%] md:right-[20%] top-[10%] md:top-[15%]"
        />
        <ElegantShape
          delay={0.7}
          width={150}
          height={40}
          rotate={-25}
          gradient="from-[#e9c176]/[0.14]"
          className="left-[20%] md:left-[25%] top-[5%] md:top-[10%]"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 md:px-10">
        <div className="max-w-3xl mx-auto text-center">

          {/* Badge */}
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-white/[0.04] border border-[#e9c176]/20 mb-8 md:mb-12"
          >
            <Circle className="h-2 w-2 fill-[#e9c176]/80 text-[#e9c176]/80" />
            <span className="font-inter text-sm text-white/60 tracking-[0.08em]">
              {badge}
            </span>
          </motion.div>

          {/* Title */}
          <motion.div
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
          >
            <h1 className="font-serif text-4xl sm:text-6xl md:text-8xl font-bold mb-6 md:mb-8 tracking-[-0.02em] leading-[0.92]">
              <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80">
                {title1}
              </span>
              <br />
              {/* Gold → cream gradient — brand palette */}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#e9c176] via-[#fff8f7]/90 to-[#e9c176]">
                {title2}
              </span>
            </h1>
          </motion.div>

          {/* Description */}
          <motion.div
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
          >
            <p className="font-inter text-base sm:text-lg text-white/40 mb-8 leading-relaxed font-light tracking-wide max-w-xl mx-auto">
              {description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Top + bottom fade — bottom fades to cream (#fff8f7) for seamless section transition */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#fff8f7] via-transparent to-[#1a0000]/80 pointer-events-none" />
    </div>
  );
}

export { HeroGeometric };

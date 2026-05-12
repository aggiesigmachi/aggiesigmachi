import { motion } from 'framer-motion'

export default function StatCard({ value, label, description }) {
  return (
    <motion.div
      whileHover={{
        scale: 1.04,
        borderColor: 'rgba(201,168,76,0.55)',
        backgroundColor: 'rgba(255,255,255,0.1)',
      }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex-1 min-w-[140px] max-w-[190px] backdrop-blur-md bg-white/[0.06] border border-white/20 p-5 md:p-6 text-center cursor-default"
    >
      <p className="font-garamond text-gold text-3xl md:text-4xl font-bold leading-none mb-1.5">
        {value}
      </p>
      <p className="text-white text-[11px] font-semibold tracking-[0.25em] uppercase mb-1">
        {label}
      </p>
      {description && (
        <p className="text-white/45 text-[11px] tracking-wide leading-snug">
          {description}
        </p>
      )}
    </motion.div>
  )
}

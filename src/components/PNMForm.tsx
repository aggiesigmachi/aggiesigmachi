'use client'

import { useState, useRef } from 'react'
import { motion, useInView, AnimatePresence, useReducedMotion } from 'framer-motion'

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormValues {
  firstName: string
  lastName:  string
  hometownCity: string
  phone:     string
  email:     string
  instagram: string
  address:   string
  website:   string
}

const EMPTY: FormValues = {
  firstName: '',
  lastName:  '',
  hometownCity: '',
  phone:     '',
  email:     '',
  instagram: '',
  address:   '',
  website:   '',
}


// ─── Field ────────────────────────────────────────────────────────────────────

function Field({
  label, type = 'text', placeholder, value, onChange,
  required = true, autoComplete, prefix,
}: {
  label:         string
  type?:         string
  placeholder?:  string
  value:         string
  onChange:      (v: string) => void
  required?:     boolean
  autoComplete?: string
  prefix?:       string
}) {
  const [focused, setFocused] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-inter text-[10px] font-semibold tracking-[0.18em] uppercase text-ink-muted/70 flex items-center gap-2">
        {label}
        {!required && (
          <span className="font-normal normal-case tracking-wide text-outline text-[10px]">
            Optional
          </span>
        )}
      </label>
      <div className={[
        'flex items-end gap-1 transition-all duration-200 border-b',
        focused ? 'border-b-[2px] border-crimson' : 'border-outline-subtle',
      ].join(' ')}>
        {prefix && (
          <span className="font-inter text-[15px] text-outline pb-2.5 select-none" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent py-2.5 font-inter text-[15px] text-ink placeholder:text-outline/40 outline-none w-full"
        />
      </div>
    </div>
  )
}

// ─── Success ──────────────────────────────────────────────────────────────────

function SuccessState({ heading, body }: { heading: string; body: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="flex flex-col items-center text-center gap-5 py-8 h-full justify-center"
    >
      <div className="w-14 h-14 rounded-full border-[2px] border-crimson flex items-center justify-center">
        <svg className="w-6 h-6 text-crimson" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div>
        <h3 className="font-serif text-ink font-bold text-2xl mb-2 tracking-[-0.01em]">
          {heading}
        </h3>
        <p className="font-inter text-ink-muted text-[14px] leading-relaxed max-w-xs mx-auto">
          {body}
        </p>
      </div>
      <div className="flex items-center gap-3 w-40" aria-hidden="true">
        <div className="flex-1 h-px bg-outline-subtle" />
        <svg width="6" height="6" viewBox="0 0 8 8" fill="currentColor" className="text-gold shrink-0">
          <rect x="1" y="1" width="6" height="6" transform="rotate(45 4 4)" />
        </svg>
        <div className="flex-1 h-px bg-outline-subtle" />
      </div>
      <p className="font-serif text-crimson italic text-lg">In Hoc Signo Vinces</p>
    </motion.div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function PNMForm({ contentBlocks = {} }: { contentBlocks?: Record<string, string> }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const inView   = useInView(panelRef, { once: true, margin: '-80px' })
  const shouldReduce = useReducedMotion()

  const pnmEyebrow       = contentBlocks['pnm_eyebrow']        ?? 'Fall and Spring Recruitment · Eta Upsilon Chapter'
  const pnmHeading       = contentBlocks['pnm_heading']        ?? 'Express Your Interest'
  const pnmBody          = contentBlocks['pnm_body']           ?? 'Fill out the form and a member of our recruitment team will reach out to you personally before Rush begins.'
  const pnmSuccessHeading = contentBlocks['pnm_success_heading'] ?? "You're on the list."
  const pnmSuccessBody   = contentBlocks['pnm_success_body']   ?? 'A brother will reach out to you shortly. We look forward to meeting you during Rush.'

  const [values,     setValues]     = useState<FormValues>(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [submitted,  setSubmitted]  = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function set(field: keyof FormValues) {
    return (v: string) => setValues(prev => ({ ...prev, [field]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError(null)
    try {
      const res = await fetch('/api/submit-interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error ?? 'Something went wrong. Please try again.')
        setSubmitting(false)
        return
      }
      setSubmitted(true)
    } catch {
      setSubmitError('Network error. Please try again.')
    }
    setSubmitting(false)
  }

  return (
    <section id="rush-info" aria-labelledby="pnm-form-heading" className="bg-surface-low">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 md:py-20">

        {/* Split panel */}
        <div
          ref={panelRef}
          className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] overflow-hidden rounded-[4px]"
          style={{ boxShadow: '0 8px 48px rgba(87,0,0,0.12)' }}
        >

          {/* ── Left — crimson pitch panel ── */}
          <motion.div
            initial={{ opacity: 0, x: shouldReduce ? 0 : -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.72, ease: EASE }}
            className="bg-crimson px-8 py-12 md:px-12 md:py-14 flex flex-col justify-between gap-10"
          >
            {/* Top content */}
            <div className="flex flex-col gap-5">
              <p className="font-inter text-[10px] font-semibold tracking-[0.25em] uppercase text-gold-light/70">
                {pnmEyebrow}
              </p>
              <h2
                id="pnm-form-heading"
                className="font-serif text-white font-bold leading-[0.92] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
              >
                {pnmHeading}
              </h2>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={inView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
                className="w-10 h-[2px] bg-gold-light origin-left"
                aria-hidden="true"
              />
              <p className="font-inter text-white/55 text-[14px] md:text-[15px] leading-[1.72]">
                {pnmBody}
              </p>
            </div>

            {/* Motto */}
            <div className="flex flex-col gap-4">
              <div className="h-px bg-white/[0.1]" aria-hidden="true" />
              <p className="font-serif text-white/35 italic text-[15px]">
                In Hoc Signo Vinces
              </p>
            </div>
          </motion.div>

          {/* ── Right — form panel ── */}
          <motion.div
            initial={{ opacity: 0, x: shouldReduce ? 0 : 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.72, ease: EASE, delay: 0.1 }}
            className="bg-white px-8 py-12 md:px-12 md:py-14"
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <SuccessState key="success" heading={pnmSuccessHeading} body={pnmSuccessBody} />
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field
                      label="First Name" placeholder="James"
                      value={values.firstName} onChange={set('firstName')}
                      autoComplete="given-name"
                    />
                    <Field
                      label="Last Name" placeholder="Whitfield"
                      value={values.lastName} onChange={set('lastName')}
                      autoComplete="family-name"
                    />
                  </div>
                  <Field
                    label="Hometown City" placeholder="Houston, TX"
                    value={values.hometownCity} onChange={set('hometownCity')}
                    autoComplete="address-level2"
                  />
                  <Field
                    label="Phone" type="tel" placeholder="(512) 555-0100"
                    value={values.phone} onChange={set('phone')}
                    autoComplete="tel"
                  />
                  <Field
                    label="Email" type="email" placeholder="james@tamu.edu"
                    value={values.email} onChange={set('email')}
                    autoComplete="email"
                  />
                  <Field
                    label="Instagram" placeholder="username" prefix="@"
                    value={values.instagram} onChange={set('instagram')}
                    autoComplete="off"
                  />
                  <Field
                    label="Address" placeholder="College Station, TX"
                    value={values.address} onChange={set('address')}
                    required={false} autoComplete="street-address"
                  />
                  <div className="hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        tabIndex={-1}
                        autoComplete="off"
                        value={values.website}
                        onChange={e => setValues(prev => ({ ...prev, website: e.target.value }))}
                      />
                    </label>
                  </div>

                  {submitError && (
                    <p className="text-red-600 text-[13px] text-center">{submitError}</p>
                  )}

                  <div className="pt-3">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={submitting ? {} : { scale: 1.01 }}
                      whileTap={submitting ? {} : { scale: 0.98 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="w-full bg-crimson text-white font-inter text-[11px] font-semibold tracking-[0.2em] uppercase py-4 rounded-[2px] transition-colors duration-200 hover:bg-crimson-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {submitting ? 'Submitting…' : 'Submit Your Interest'}
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>
    </section>
  )
}

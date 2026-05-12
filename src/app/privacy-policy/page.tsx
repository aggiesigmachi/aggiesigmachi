import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Privacy Policy — Sigma Chi Texas A&M',
  description: 'Privacy policy for the Eta Upsilon Chapter of Sigma Chi at Texas A&M University.',
  robots: { index: false, follow: false },
}

const SECTIONS = [
  {
    heading: 'Statement of Policy on Privacy',
    body: `Sigma Chi's member privacy policy is provided to help members understand how the Fraternity protects their privacy and provides an opportunity to make informed choices about the management of personal information. This policy applies to all Sigma Chi entities operating from headquarters at 1714 Hinman Avenue, Evanston, Illinois, including the Sigma Chi Fraternity, Sigma Chi Corporation, Sigma Chi Foundation, Constantine Capital Inc., Risk Management Foundation, Sigma Chi Leadership Institute, Blue and Gold Travel Services of Illinois, and Constantine Housing Initiative.`,
  },
  {
    heading: 'How We Collect Personal Information',
    body: null,
    bullets: [
      'Pledgeship applications and membership records',
      'Communications in person, by phone, by mail, or through our website',
      'Submissions from chapters, undergraduate members, and alumni',
      'Governmental reporting agencies',
      'Information-sharing relationships with your institution of higher education',
      'Corrections provided by vendors',
      'Information from your web browser when you visit our websites',
      'Other sources in connection with providing products or services',
    ],
  },
  {
    heading: 'How We Keep Information Secure',
    body: `Information security is one of our highest priorities. We regularly assess security standards and procedures to protect against unauthorized access to, alteration, disclosure, or destruction of personal information. Access to personal information is limited to employees who need that information to perform their duties. Employees who violate our privacy policies are subject to disciplinary action. Vendors, suppliers, and licensees are contractually bound to uphold our privacy procedures.`,
  },
  {
    heading: 'Information Sharing Within Sigma Chi',
    body: `Sigma Chi may share personal information collected about members among the related entities listed above. If you prefer that we not share your information among these entities, you may opt out by contacting Sigma Chi Headquarters at (847) 869-3655 or by emailing update@sigmachi.org.`,
  },
  {
    heading: 'Information Sharing Outside Sigma Chi',
    body: `Members agree that the Fraternity may disclose information they provide to third parties that may offer goods and/or services. If you prefer that we not share your information with outside parties, you may opt out by contacting Sigma Chi Headquarters at (847) 869-3655 or emailing update@sigmachi.org. Please be aware that opting out of this information sharing will limit opportunities for you to receive membership, product, and service information.`,
  },
  {
    heading: 'Other Permitted Disclosures',
    body: `Sigma Chi may share personal information as required or permitted by law, including for fraud protection, in response to subpoenas or legal process, for membership record servicing, under service provision agreements, and for licensing or marketing partnerships. Any company receiving personal information in these circumstances is contractually obligated to maintain confidentiality and security.`,
  },
  {
    heading: 'SMS and Text Messaging',
    body: `Sigma Chi does not share SMS opt-in consent or phone numbers obtained for text messaging purposes with any third-party organizations for their own marketing use.`,
  },
  {
    heading: 'External Web Links',
    body: `Our websites may contain links to external sites operated by chapters, partner organizations, or other third parties. We are not responsible for the collection, use, or security of information by companies, entities, organizations, or chapters outside of Sigma Chi that may be linked to our websites. We encourage you to review the privacy policies of any external site you visit.`,
  },
  {
    heading: "Children's Online Privacy",
    body: `We do not knowingly collect, maintain, or use personal information from our websites about children under the age of 13. If we receive personal information that we later learn was submitted by a child under 13, we will use that information only to respond to the child, to notify the child's parents, or to seek verifiable parental consent.`,
  },
  {
    heading: 'Questions and Contact',
    body: `If you have questions about this privacy policy or the handling of your personal information, please contact Sigma Chi Headquarters:\n\n1714 Hinman Avenue\nEvanston, Illinois 60201\nPhone: (847) 869-3655\nEmail: update@sigmachi.org`,
  },
]

export default async function PrivacyPolicyPage() {
  const supabase = await createClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')
  const raw = blocks?.find(b => b.id === 'privacy_policy_sections')?.value
  let sections = SECTIONS
  if (raw) {
    try {
      const parsed = JSON.parse(typeof raw === 'string' ? raw : JSON.stringify(raw))
      if (Array.isArray(parsed) && parsed.length) sections = parsed
    } catch {}
  }
  return (
    <main className="bg-cream min-h-screen">

      {/* ── Page header ── */}
      <div className="bg-crimson border-b-[3px] border-crimson-container pt-28 pb-16 md:pt-32 md:pb-20 px-6 md:px-10">
        <div className="max-w-3xl mx-auto">
          <p className="font-inter text-[11px] font-semibold tracking-[0.22em] uppercase text-gold-light mb-4">
            Eta Upsilon Chapter · Texas A&M University
          </p>
          <h1
            className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em] mb-5"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}
          >
            Privacy Policy
          </h1>
          <p className="font-inter text-cream/60 text-base leading-relaxed max-w-xl">
            This policy explains how Sigma Chi collects, uses, and protects the personal information of its members. It applies to the Eta Upsilon Chapter and all Sigma Chi national entities.
          </p>
          <p className="font-inter text-cream/40 text-[12px] tracking-wide mt-6">
            Adopted by the Executive Committee · Originally effective 2002
          </p>
        </div>
      </div>

      {/* ── Policy content ── */}
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="flex flex-col gap-12">
          {SECTIONS.map(({ heading, body, bullets }, i) => (
            <section key={i} aria-labelledby={`section-${i}`}>
              <h2
                id={`section-${i}`}
                className="font-serif text-ink font-bold text-xl md:text-2xl leading-snug tracking-[-0.01em] mb-4"
              >
                {heading}
              </h2>
              <div className="w-8 h-[2px] bg-gold mb-5" aria-hidden="true" />
              {body && (
                <p className="font-inter text-ink-muted text-[15px] leading-[1.8] whitespace-pre-line">
                  {body}
                </p>
              )}
              {bullets && (
                <ul className="flex flex-col gap-2 mt-1">
                  {bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3 font-inter text-ink-muted text-[15px] leading-[1.75]">
                      <span className="mt-[0.45em] w-1.5 h-1.5 rounded-full bg-crimson shrink-0" aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mt-16 mb-10" aria-hidden="true">
          <div className="flex-1 h-px bg-outline-subtle" />
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className="shrink-0 text-gold">
            <rect x="1" y="1" width="6" height="6" fill="currentColor" transform="rotate(45 4 4)" />
          </svg>
          <div className="flex-1 h-px bg-outline-subtle" />
        </div>

        <p className="font-inter text-ink-muted/60 text-[13px] leading-relaxed text-center">
          For the full national privacy policy, visit{' '}
          <a
            href="https://sigmachi.org/privacy-policy-3/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-crimson hover:text-crimson/70 transition-colors duration-200 underline underline-offset-2"
          >
            sigmachi.org
          </a>
          . Questions? Contact Sigma Chi Headquarters at{' '}
          <a
            href="mailto:update@sigmachi.org"
            className="text-crimson hover:text-crimson/70 transition-colors duration-200 underline underline-offset-2"
          >
            update@sigmachi.org
          </a>
          .
        </p>
      </div>

      <Footer />
    </main>
  )
}

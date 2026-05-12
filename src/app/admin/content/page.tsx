import { createClient } from '@/lib/supabase/server'
import ContentAdminClient from '@/components/admin/ContentAdminClient'

const DEFAULT_MEMBERS = [
  { id: '01', name: 'James Whitfield',  role: 'Chapter President',   bio: 'A senior in Political Science, James leads Eta Upsilon with a steady commitment to the values at the heart of Sigma Chi.', major: 'Political Science',     hometown: 'Houston, TX' },
  { id: '02', name: 'Carter Sullivan',  role: 'VP of Recruitment',   bio: 'Carter is dedicated to building a brotherhood of men who exemplify character and excellence.',                                major: 'Business Administration', hometown: 'Dallas, TX'  },
  { id: '03', name: 'Marcus Reid',      role: 'VP of Scholarship',   bio: 'With a chapter GPA of 3.41, Marcus ensures academic excellence remains central.',                                            major: 'Finance',               hometown: 'Austin, TX'  },
]

const DEFAULT_ROW1 = [
  { name: 'J.P. Morgan',   src: '/images/logos/jpmorgan.svg'     },
  { name: 'Barclays',      src: '/images/logos/barclays.png'     },
  { name: 'IBM',           src: '/images/logos/ibm.png'          },
  { name: 'Wells Fargo',   src: '/images/logos/wellsfargo.png'   },
  { name: 'Boeing',        src: '/images/logos/boeing.png'       },
  { name: 'PNC',           src: '/images/logos/pnc.png'          },
  { name: 'EOG Resources', src: '/images/logos/eog.png'          },
  { name: 'Cheniere',      src: '/images/logos/cheniere.png'     },
  { name: 'CITGO',         src: '/images/logos/citgo.png'        },
  { name: 'Raymond James', src: '/images/logos/raymondjames.png' },
]

const DEFAULT_ROW2 = [
  { name: 'Newmark',             src: '/images/logos/newmark.png'            },
  { name: 'PlainsCapital Bank',  src: '/images/logos/plainscapital.png'      },
  { name: 'McKinstry',           src: '/images/logos/mckinstry.png'          },
  { name: 'Fortress',            src: '/images/logos/fortress.png'           },
  { name: 'Gunvor',              src: '/images/logos/gunvor.png'             },
  { name: 'Priority Power',      src: '/images/logos/prioritypower.png'      },
  { name: 'Westlake Securities', src: '/images/logos/westlakesecurities.png' },
  { name: 'LeasePoint',          src: '/images/logos/leasepoint.png'         },
  { name: 'WGA',                 src: '/images/logos/wga.png'                },
  { name: 'Pogue',               src: '/images/logos/pogue.png'              },
]

const DEFAULT_WHY_RUSH_CARDS = [
  { num: '01', title: 'A Lifelong Network',   body: '133 brothers strong on campus and over 300,000 initiated members worldwide. The relationships you build in Sigma Chi outlast your college years and define your professional life for decades.' },
  { num: '02', title: 'Academic Excellence',  body: 'Our chapter GPA of 3.414 is the 2nd highest on campus. 133 brothers hold each other accountable — studying together, tutoring each other, and setting a standard the university recognizes.' },
  { num: '03', title: 'Leadership by Design', body: 'The last three senior class presidents at Texas A&M have all come from the Eta Upsilon Chapter. Sigma Chi is a proving ground — the men who lead here go on to lead in every field that matters.' },
  { num: '04', title: 'A Home at Texas A&M',  body: 'Our chapter house is more than an address — it is a place to study, to rest, and to belong. You will always have a home in this brotherhood.', quoteText: 'Sigma Chi is the best decision I made at Texas A&M.', quoteAuthor: "Collin Miller '26" },
]

const DEFAULT_VISION_CARDS = [
  { num: '01', title: 'A Home for Brotherhood', body: '133 brothers sharing one roof — a space built for community, daily connection, and the bonds that outlast college and define a lifetime.' },
  { num: '02', title: 'A Space for Leadership', body: 'A formal chapter room, structured meeting spaces, and an environment that cultivates the men who go on to lead companies, serve communities, and shape Texas A&M.' },
  { num: '03', title: 'A Legacy for the Future', body: "This campaign doesn't just build walls. It builds the foundation for the next 50 years of brotherhood, tradition, and men who carry the Eta Upsilon name forward." },
]

const DEFAULT_FOUNDERS = [
  { name: 'Benjamin Piatt Runkle',   position: 'Courageous in spirit and idealism',      image: '/images/founders/runkle.jpg'   },
  { name: 'Thomas Cowan Bell',       position: 'The qualities of learning',               image: '/images/founders/bell.jpg'     },
  { name: 'William Lewis Lockwood',  position: 'Honest and trustworthy through life',     image: '/images/founders/lockwood.jpg' },
  { name: 'Isaac M. Jordan',         position: 'Energetic and faithful to every task',    image: '/images/founders/jordan.jpg'   },
  { name: 'Daniel William Cooper',   position: 'Ruler of the spirit',                     image: '/images/founders/cooper.jpg'   },
  { name: 'Franklin Howard Scobey',  position: 'Courteous and loyal in his friendship',   image: '/images/founders/scobey.jpg'   },
  { name: 'James Parks Caldwell',    position: 'True to principle',                       image: '/images/founders/caldwell.jpg' },
]

const DEFAULT_TIMELINE_EVENTS = [
  { year: '1855',  event: 'Founding',                detail: 'Seven men publicly announce Sigma Chi at Miami University in Oxford, Ohio, on June 28 — built on friendship, justice, and learning.' },
  { year: '1856',  event: 'Renamed Sigma Chi',       detail: "After the theft of the fraternity's founding documents, the organization formally adopts the name Sigma Chi." },
  { year: '1864',  event: 'The Constantine Chapter', detail: "Harry St. John Dixon founds a chapter within the Confederate Army to preserve fraternal bonds during the Civil War — a testament to the brotherhood's resilience." },
  { year: '1876',  event: 'The Purdue Case',         detail: 'Member Thomas P. Hawley successfully challenges an anti-fraternity admission policy at Purdue, establishing legal recognition of fraternity rights on campus.' },
  { year: '1900',  event: 'National Reach',          detail: "Sigma Chi has installed 74 chapters across the United States, with 58 remaining active — cementing its place as one of the nation's leading fraternities." },
  { year: '1922',  event: 'International Expansion', detail: 'The Beta Omega chapter is installed at the University of Toronto, making Sigma Chi an international fraternity for the first time.' },
  { year: '1939',  event: 'Sigma Chi Foundation',    detail: 'The Sigma Chi Foundation is incorporated in Colorado to support educational endowments, scholarships, and leadership programs for brothers nationwide.' },
  { year: '1971',  event: 'Open Membership',         detail: 'Sigma Chi eliminates its racial membership restriction, fulfilling the founding promise that character — not background — determines membership.' },
  { year: '1976',  event: 'Eta Upsilon Founded',     detail: 'The Eta Upsilon Chapter is chartered at Texas A&M University on February 21, bringing the Sigma Chi tradition to College Station.' },
  { year: 'Today', event: '380,000+ Brothers Strong',detail: '244 active undergraduate chapters and over 380,000 initiated members across North America — still guided by the same values seven men chose in 1855.' },
]

const DEFAULT_LEGACY_STATS = [
  { value: '1855',  label: 'Year Founded'         },
  { value: '244',   label: 'Active Chapters'      },
  { value: '380K+', label: 'Initiated Members'    },
  { value: '170+',  label: 'Years of Brotherhood' },
]

const DEFAULT_PILLARS = [
  { label: 'Friendship', body: 'The bond that holds brothers through every challenge.' },
  { label: 'Justice',    body: 'Merit over politics — the principle that started it all.' },
  { label: 'Learning',   body: 'The pursuit that elevates the individual and the chapter.' },
]

const DEFAULT_STORY_BEATS = [
  { year: 'Autumn 1854',    headline: 'A vote on principle',         body: 'Four DKE brothers voted their conscience in a literary society election, refusing to back a fraternity-endorsed candidate. Their chapter declared them disloyal.' },
  { year: 'February 1855',  headline: 'An offer met with expulsion', body: 'The four extended a dinner invitation to heal the rift. Their estranged brothers arrived with a DKE alumnus who demanded their expulsion. Runkle removed his badge and walked out.' },
  { year: 'June 28, 1855',  headline: 'Seven men. One declaration.', body: 'Joined by William Lockwood — who had never pledged any fraternity — the expelled brothers announced their new organization on Commencement Day, grounding it in friendship, justice, and learning.' },
]

const DEFAULT_BROTHER_QUOTES = [
  { quote: 'Sigma Chi is the best decision I made at Texas A&M. The brotherhood here is unlike anything else on campus.', name: 'James Whitfield', year: "Class of '25", role: 'Chapter President' },
  { quote: 'The network and leadership I gained through this chapter opened doors I never expected. This brotherhood prepares you for life.', name: 'Carter Sullivan', year: "Class of '26", role: 'VP of Recruitment' },
  { quote: "From the first day, this chapter pushed me to be a better man in every area of life. I wouldn't trade this experience for anything.", name: 'Marcus Reid', year: "Class of '26", role: 'VP of Scholarship' },
]

const DEFAULT_CONTACTS = [
  { name: 'Luke Ubanoski', role: 'Consul',            email: 'aggiesigmachipresident@gmail.com' },
  { name: 'Thomas Pham',   role: 'Pro-Consul',        email: 'aggiesigmachivp@gmail.com'        },
  { name: 'Connor Quilici', role: 'VP of Finance',    email: 'aggiesigmachitreasurer@gmail.com' },
  { name: 'Drew Kates',    role: 'Alumni Chair',      email: 'drewkates@tamu.edu'               },
  { name: 'Ryan Adamec',   role: 'VP of Philanthropy', email: 'Aggiesigmachiphil@gmail.com'     },
]

const DEFAULT_PRIVACY_SECTIONS = [
  { heading: 'Statement of Policy on Privacy', body: "Sigma Chi's member privacy policy is provided to help members understand how the Fraternity protects their privacy and provides an opportunity to make informed choices about the management of personal information." },
  { heading: 'How We Collect Personal Information', bullets: ['Pledgeship applications and membership records', 'Communications in person, by phone, by mail, or through our website', 'Submissions from chapters, undergraduate members, and alumni'] },
  { heading: 'How We Keep Information Secure', body: 'Information security is one of our highest priorities. We regularly assess security standards and procedures to protect against unauthorized access.' },
]

const DEFAULT_TERMS_SECTIONS = [
  { heading: 'Acceptance of Terms', body: 'By accessing and using this website, you accept and agree to be bound by the terms and provisions of this agreement.' },
  { heading: 'Use of Content', body: 'All content on this website is the property of the Eta Upsilon Chapter of Sigma Chi or its content suppliers and is protected by applicable intellectual property laws.' },
  { heading: 'Contact', body: 'Questions about these terms may be directed to the chapter leadership via the Contact page.' },
]

export default async function ContentAdminPage() {
  const supabase = await createClient()
  const { data: blocks } = await supabase.from('content_blocks').select('id, value')

  const contentMap: Record<string, string> = {}
  for (const block of blocks ?? []) {
    contentMap[block.id] = typeof block.value === 'string' ? block.value : JSON.stringify(block.value)
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Site Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit all text across every page of the website. Changes appear immediately.</p>
      </div>
      <ContentAdminClient
        initialContent={contentMap}
        defaultMembers={DEFAULT_MEMBERS}
        defaultRow1={DEFAULT_ROW1}
        defaultRow2={DEFAULT_ROW2}
        defaultWhyRushCards={DEFAULT_WHY_RUSH_CARDS}
        defaultVisionCards={DEFAULT_VISION_CARDS}
        defaultContacts={DEFAULT_CONTACTS}
        defaultPrivacySections={DEFAULT_PRIVACY_SECTIONS}
        defaultTermsSections={DEFAULT_TERMS_SECTIONS}
        defaultFounders={DEFAULT_FOUNDERS}
        defaultTimelineEvents={DEFAULT_TIMELINE_EVENTS}
        defaultLegacyStats={DEFAULT_LEGACY_STATS}
        defaultPillars={DEFAULT_PILLARS}
        defaultStoryBeats={DEFAULT_STORY_BEATS}
        defaultBrotherQuotes={DEFAULT_BROTHER_QUOTES}
      />
    </div>
  )
}

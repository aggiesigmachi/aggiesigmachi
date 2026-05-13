import { createServiceClient } from '@/lib/supabase/server'
import MediaAdminClient from '@/components/admin/MediaAdminClient'

export interface ImageSlot {
  id: string
  label: string
  defaultSrc: string
  type?: 'image' | 'video'
  circularCrop?: boolean
}

export interface ImageSection {
  page: string
  description: string
  slots: ImageSlot[]
}

export const IMAGE_SECTIONS: ImageSection[] = [
  {
    page: 'Site Branding',
    description: 'Logo shown in the navbar and favicon shown in the browser tab.',
    slots: [
      { id: 'site_logo_url',    label: 'Navbar Logo',   defaultSrc: '/images/logo.png' },
      { id: 'site_favicon_url', label: 'Favicon (browser tab icon)', defaultSrc: '/favicon.svg', circularCrop: true },
    ],
  },
  {
    page: 'Homepage',
    description: 'Images visible on the main landing page at /',
    slots: [
      { id: 'img_home_hero',          label: 'Hero Background',    defaultSrc: '/images/hero.jpg' },
      { id: 'img_explore_about',      label: 'About Sigma Chi Card', defaultSrc: '/images/mp2.jpg' },
      { id: 'img_explore_brothers',   label: 'Brothers Card',      defaultSrc: '/images/mp1.jpg' },
      { id: 'img_explore_recruitment',label: 'Recruitment Card',   defaultSrc: '/images/mp3.jpg' },
    ],
  },
  {
    page: 'History Page',
    description: 'Images on the /history page.',
    slots: [
      { id: 'img_history_hero',            label: 'Hero Background',          defaultSrc: '/images/founders.png'         },
      { id: 'img_history_founding_photo',  label: 'Founding Photo',           defaultSrc: '/images/circle-of-hands.jpg'  },
      { id: 'img_history_crest',           label: 'Sigma Chi Crest',          defaultSrc: '/images/sigma-chi-crest.png'  },
      { id: 'img_history_chapter_logo',    label: 'Chapter Crest (Eta Upsilon)', defaultSrc: '/images/logo.png'          },
    ],
  },
  {
    page: 'Brothers Page',
    description: 'Images on the /brothers page including the hero and the photo mosaic grid.',
    slots: [
      { id: 'img_brothers_hero',      label: 'Hero Background',    defaultSrc: '/images/brothers-dye.jpg' },
      { id: 'img_mosaic_brotherhood', label: 'Mosaic — Brotherhood', defaultSrc: '/images/recruitment-2.jpg' },
      { id: 'img_mosaic_tradition',   label: 'Mosaic — Tradition', defaultSrc: '/images/mosaic/tradition.jpg' },
      { id: 'img_mosaic_excellence',  label: 'Mosaic — Excellence', defaultSrc: '/images/mosaic/excellence.jpg' },
      { id: 'img_mosaic_leadership',  label: 'Mosaic — Leadership', defaultSrc: '/images/mosaic/leadership.jpg' },
      { id: 'img_mosaic_service',     label: 'Mosaic — Service',   defaultSrc: '/images/mosaic/service.jpg' },
      { id: 'img_mosaic_in_hoc',      label: 'Mosaic — In Hoc Signo Vinces', defaultSrc: '/images/mosaic/in-hoc-signo-vinces.jpg' },
      { id: 'img_mosaic_legacy',      label: 'Mosaic — Legacy',    defaultSrc: '/images/mosaic/legacy.jpg' },
    ],
  },
  {
    page: 'Recruitment Page',
    description: 'Images on the /recruitment page.',
    slots: [
      { id: 'img_recruitment_hero',   label: 'Hero Background',    defaultSrc: '/images/rush.jpg' },
    ],
  },
  {
    page: 'House Campaign Page',
    description: 'Hero video and gallery photos shown on the /house campaign page.',
    slots: [
      { id: 'video_house_hero', label: 'Hero Video', defaultSrc: '/videos/house-hero.mp4', type: 'video' as const },
      { id: 'img_house_aerial',       label: 'Aerial Photo',       defaultSrc: '/images/house/aerial.png' },
      { id: 'img_house_great_room',   label: 'Great Room',         defaultSrc: '/images/house/great-room.jpg' },
      { id: 'img_house_court',        label: 'Basketball Court',   defaultSrc: '/images/house/court.jpg' },
      { id: 'img_house_chapter_room', label: 'Chapter Room',       defaultSrc: '/images/house/chapter-room.png' },
      { id: 'img_house_ceremony',     label: 'Ceremony Space',     defaultSrc: '/images/house/ceremony.jpg' },
    ],
  },
  {
    page: 'News Page',
    description: 'Hero background image shown at the top of the /news page.',
    slots: [
      { id: 'img_news_hero', label: 'Hero Background', defaultSrc: '/images/circle-of-hands.jpg' },
    ],
  },
]

const ALL_IDS = IMAGE_SECTIONS.flatMap(s => s.slots.map(sl => sl.id))

export default async function MediaAdminPage() {
  const supabase = createServiceClient()
  const { data: blocks } = await supabase
    .from('content_blocks')
    .select('id, value')
    .in('id', ALL_IDS)

  const overrides: Record<string, string> = {}
  for (const b of blocks ?? []) {
    overrides[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  const sections = IMAGE_SECTIONS.map(section => ({
    ...section,
    slots: section.slots.map(s => ({
      ...s,
      currentSrc: overrides[s.id] ?? s.defaultSrc,
    })),
  }))

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-10">
      <div>
        <h1 className="text-2xl font-serif text-[#570000] font-semibold">Media</h1>
        <p className="text-gray-500 text-sm mt-1">Replace any image on the website. Changes go live immediately.</p>
      </div>
      <MediaAdminClient sections={sections} />
    </div>
  )
}

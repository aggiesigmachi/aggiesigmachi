'use client'

import { useState, useRef } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import ImageCropModal from './ImageCropModal'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Member       { id?: string; name: string; role: string; bio: string; image?: string; major?: string; hometown?: string }
interface Company      { name: string; src: string; scale?: string }
interface Card         { num: string; title: string; body: string; quoteText?: string; quoteAuthor?: string }
interface Contact      { name: string; role: string; email: string }
interface Section      { heading: string; body?: string; bullets?: string[] }
interface BrotherQuote  { quote: string; name: string; year: string; role: string }
interface StoryBeat    { year: string; headline: string; body: string }
interface Founder      { name: string; position: string; image: string }
interface TimelineEvt  { year: string; event: string; detail: string }
interface LegacyStat   { value: string; label: string }
interface Pillar       { label: string; body: string }

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseJson<T>(val: string | undefined, fallback: T): T {
  if (!val) return fallback
  try { const p = JSON.parse(val); return Array.isArray(p) ? p as T : fallback } catch { return fallback }
}

// ─── Shared field components ──────────────────────────────────────────────────

function TextField({ label, id, value, onChange, onSave, saving, saved }: {
  label: string; id: string; value: string
  onChange: (v: string) => void
  onSave: (id: string) => void
  saving: string | null; saved: string | null
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] w-full"
      />
      <div className="flex justify-end">
        <SaveBtn id={id} saving={saving} saved={saved} onSave={onSave} />
      </div>
    </div>
  )
}

function TextAreaField({ label, id, value, onChange, onSave, saving, saved, rows = 4 }: {
  label: string; id: string; value: string; rows?: number
  onChange: (v: string) => void
  onSave: (id: string) => void
  saving: string | null; saved: string | null
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none w-full"
      />
      <div className="flex justify-end">
        <SaveBtn id={id} saving={saving} saved={saved} onSave={onSave} />
      </div>
    </div>
  )
}

function SaveBtn({ id, saving, saved, onSave }: { id: string; saving: string | null; saved: string | null; onSave: (id: string) => void }) {
  return (
    <button
      onClick={() => onSave(id)}
      disabled={saving === id}
      className="min-h-11 text-sm bg-[#570000] text-white px-4 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
    >
      {saving === id ? 'Saving…' : saved === id ? '✓ Saved' : 'Save'}
    </button>
  )
}

function JsonSaveBtn({ label, saving, saved, onSave }: { label?: string; saving: boolean; saved: boolean; onSave: () => void }) {
  return (
    <button
      onClick={onSave}
      disabled={saving}
      className="min-h-11 text-sm bg-[#570000] text-white px-4 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
    >
      {saving ? 'Saving…' : saved ? '✓ Saved' : (label ?? 'Save All')}
    </button>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">{children}</h2>
}

function Divider() { return <div className="border-t border-gray-100 my-6" /> }

// ─── Tab definitions ──────────────────────────────────────────────────────────

const TABS = ['Home', 'History', 'Brothers', 'Recruitment', 'House Campaign', 'News', 'Footer', 'Contact', 'Legal'] as const
type Tab = typeof TABS[number]

// ─── Main component ───────────────────────────────────────────────────────────

// ─── Draggable member row ─────────────────────────────────────────────────────

function MemberRow({ m, i, uploadingMember, memberPhotoRef, interceptMemberPhoto, setMembers }: {
  m: Member
  i: number
  uploadingMember: number | null
  memberPhotoRef: React.RefObject<HTMLInputElement | null>
  interceptMemberPhoto: (idx: number, file: File) => void
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>
}) {
  const controls = useDragControls()

  return (
    <Reorder.Item value={m} dragListener={false} dragControls={controls} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3 bg-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Drag handle */}
          <div
            onPointerDown={e => controls.start(e)}
            className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors select-none px-1 touch-none"
            title="Drag to reorder"
          >
            ⠿
          </div>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Member {i + 1}</span>
        </div>
        <button onClick={() => setMembers(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
      </div>

      <div className="flex items-center gap-4">
        <div
          onClick={() => { if (memberPhotoRef.current) { memberPhotoRef.current.dataset.idx = String(i); memberPhotoRef.current.click() } }}
          className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-[#570000] transition shrink-0"
        >
          {m.image
            ? <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
            : <span className="text-gray-400 text-[10px] text-center leading-tight px-1">No photo</span>
          }
          {uploadingMember === i && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white text-[9px]">…</span>
            </div>
          )}
        </div>
        <button
          onClick={() => { if (memberPhotoRef.current) { memberPhotoRef.current.dataset.idx = String(i); memberPhotoRef.current.click() } }}
          className="text-sm text-[#570000] hover:underline"
        >
          {m.image ? 'Replace headshot' : 'Upload headshot'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {([['Name', 'name'], ['Role / Title', 'role'], ['Major', 'major'], ['Hometown', 'hometown']] as [string, keyof Member][]).map(([lbl, key]) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{lbl}</label>
            <input value={(m[key] as string) ?? ''} onChange={e => setMembers(s => s.map((x, j) => j === i ? { ...x, [key]: e.target.value } : x))}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Bio</label>
        <textarea value={m.bio} rows={3} onChange={e => setMembers(s => s.map((x, j) => j === i ? { ...x, bio: e.target.value } : x))}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
      </div>
    </Reorder.Item>
  )
}

export default function ContentAdminClient({
  initialContent,
  defaultMembers,
  defaultRow1,
  defaultRow2,
  defaultWhyRushCards,
  defaultVisionCards,
  defaultContacts,
  defaultPrivacySections,
  defaultTermsSections,
  defaultBrotherQuotes,
  defaultStoryBeats,
  defaultFounders,
  defaultTimelineEvents,
  defaultLegacyStats,
  defaultPillars,
}: {
  initialContent: Record<string, string>
  defaultMembers: Member[]
  defaultRow1: Company[]
  defaultRow2: Company[]
  defaultWhyRushCards: Card[]
  defaultVisionCards: { num: string; title: string; body: string }[]
  defaultContacts: Contact[]
  defaultPrivacySections: Section[]
  defaultTermsSections: Section[]
  defaultBrotherQuotes: BrotherQuote[]
  defaultStoryBeats: StoryBeat[]
  defaultFounders: Founder[]
  defaultTimelineEvents: TimelineEvt[]
  defaultLegacyStats: LegacyStat[]
  defaultPillars: Pillar[]
}) {
  const [activeTab, setActiveTab] = useState<Tab>('Home')
  const [content, setContent] = useState<Record<string, string>>(initialContent)
  const [saving, setSaving] = useState<string | null>(null)
  const [saved,  setSaved]  = useState<string | null>(null)

  // JSON editors state
  const [brotherQuotes,   setBrotherQuotes]   = useState<BrotherQuote[]>(parseJson(initialContent['home_brother_quotes'], defaultBrotherQuotes))
  const [storyBeats,      setStoryBeats]      = useState<StoryBeat[]>(parseJson(initialContent['history_story_beats'], defaultStoryBeats))
  const [founders,        setFounders]        = useState<Founder[]>(parseJson(initialContent['history_founders'], defaultFounders))
  const [timelineEvents,  setTimelineEvents]  = useState<TimelineEvt[]>(parseJson(initialContent['history_timeline_events'], defaultTimelineEvents))
  const [legacyStats,     setLegacyStats]     = useState<LegacyStat[]>(parseJson(initialContent['history_legacy_stats'], defaultLegacyStats))
  const [pillars,         setPillars]         = useState<Pillar[]>(parseJson(initialContent['history_pillars'], defaultPillars))
  const [members,         setMembers]         = useState<Member[]>(parseJson(initialContent['meet_the_chapter_members'], defaultMembers))
  const [row1,            setRow1]            = useState<Company[]>(parseJson(initialContent['internships_row1'], defaultRow1))
  const [row2,            setRow2]            = useState<Company[]>(parseJson(initialContent['internships_row2'], defaultRow2))
  const [whyRushCards,    setWhyRushCards]    = useState<Card[]>(parseJson(initialContent['why_rush_cards'], defaultWhyRushCards))
  const [visionCards,     setVisionCards]     = useState<{ num: string; title: string; body: string }[]>(parseJson(initialContent['house_vision_cards'], defaultVisionCards))
  const [contacts,        setContacts]        = useState<Contact[]>(parseJson(initialContent['contact_contacts'], defaultContacts))
  const [privacySections, setPrivacySections] = useState<Section[]>(parseJson(initialContent['privacy_policy_sections'], defaultPrivacySections))
  const [termsSections,   setTermsSections]   = useState<Section[]>(parseJson(initialContent['terms_sections'], defaultTermsSections))

  const [jsonSaving, setJsonSaving] = useState<Record<string, boolean>>({})
  const [jsonSaved,  setJsonSaved]  = useState<Record<string, boolean>>({})

  // ── Upload state + refs ───────────────────────────────────────────────────
  const founderPhotoRef = useRef<HTMLInputElement>(null)
  const memberPhotoRef  = useRef<HTMLInputElement>(null)
  const row1LogoRef     = useRef<HTMLInputElement>(null)
  const row2LogoRef     = useRef<HTMLInputElement>(null)
  const [uploadingMember, setUploadingMember] = useState<number | null>(null)
  const [uploadingRow1,   setUploadingRow1]   = useState<number | null>(null)
  const [uploadingRow2,   setUploadingRow2]   = useState<number | null>(null)

  // ── Crop modal state ──────────────────────────────────────────────────────
  type PendingUpload =
    | { kind: 'member';  idx: number; file: File }
    | { kind: 'logo';    row: 'row1' | 'row2'; idx: number; file: File }
    | { kind: 'founder'; idx: number; file: File }
  const [pendingCrop, setPendingCrop] = useState<PendingUpload | null>(null)

  async function uploadBlob(path: string, blob: Blob): Promise<string | null> {
    const file = new File([blob], path.split('/').pop() ?? 'upload.png', { type: blob.type })
    const formData = new FormData()
    formData.append('path', path)
    formData.append('file', file)
    const res = await fetch('/api/admin/upload-media', { method: 'POST', body: formData })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) { alert(body.error ?? 'Unable to upload media.'); return null }
    return body.publicUrl
  }

  // Called when the user clicks a file input — show crop modal instead of uploading immediately
  function interceptMemberPhoto(idx: number, file: File) {
    setPendingCrop({ kind: 'member', idx, file })
  }
  function interceptLogoPhoto(row: 'row1' | 'row2', idx: number, file: File) {
    setPendingCrop({ kind: 'logo', row, idx, file })
  }

  // Called after cropping is confirmed
  async function handleCropApply(blob: Blob) {
    if (!pendingCrop) return
    const ts   = Date.now()

    if (pendingCrop.kind === 'founder') {
      const { idx } = pendingCrop
      setPendingCrop(null)
      setUploadingMember(idx)
      const url = await uploadBlob(`founders/${idx}-${ts}.png`, blob)
      setUploadingMember(null)
      if (url) setFounders(s => s.map((f, i) => i === idx ? { ...f, image: url } : f))
    } else if (pendingCrop.kind === 'member') {
      const { idx } = pendingCrop
      setPendingCrop(null)
      setUploadingMember(idx)
      const url = await uploadBlob(`meet-the-chapter/${idx}-${ts}.png`, blob)
      setUploadingMember(null)
      if (url) setMembers(s => s.map((m, i) => i === idx ? { ...m, image: url } : m))
    } else {
      const { row, idx } = pendingCrop
      setPendingCrop(null)
      if (row === 'row1') setUploadingRow1(idx); else setUploadingRow2(idx)
      const url = await uploadBlob(`logos/${row}-${idx}-${ts}.png`, blob)
      if (row === 'row1') setUploadingRow1(null); else setUploadingRow2(null)
      if (url) {
        const id = row === 'row1' ? 'internships_row1' : 'internships_row2'
        const currentRows = row === 'row1' ? row1 : row2
        const nextRows = currentRows.map((c, i) => i === idx ? { ...c, src: url } : c)
        if (row === 'row1') setRow1(nextRows); else setRow2(nextRows)
        await saveJson(id, nextRows)
      }
    }
  }

  // ── Save helpers ──────────────────────────────────────────────────────────

  async function saveContentBlock(id: string, value: string) {
    const res = await fetch('/api/admin/content-block', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, value }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error ?? 'Unable to save content.')
    }
  }

  async function saveField(id: string) {
    setSaving(id)
    try {
      await saveContentBlock(id, content[id] ?? '')
      setSaved(id); setTimeout(() => setSaved(null), 2000)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save content.')
    } finally {
      setSaving(null)
    }
  }

  function setField(id: string) { return (v: string) => setContent(c => ({ ...c, [id]: v })) }
  function get(id: string, fallback = '') { return content[id] ?? fallback }

  async function saveJson(id: string, value: unknown) {
    setJsonSaving(s => ({ ...s, [id]: true }))
    try {
      await saveContentBlock(id, JSON.stringify(value))
      setJsonSaved(s => ({ ...s, [id]: true })); setTimeout(() => setJsonSaved(s => ({ ...s, [id]: false })), 2000)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save content.')
    } finally {
      setJsonSaving(s => ({ ...s, [id]: false }))
    }
  }

  // ── Tab content ───────────────────────────────────────────────────────────

  const TAB_CONTENT: Record<Tab, React.ReactNode> = {

    // ── HOME ─────────────────────────────────────────────────────────────────
    Home: (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SectionLabel>Hero</SectionLabel>
          <TextField label="Eyebrow (all pages)" id="hero_eyebrow" value={get('hero_eyebrow', 'The Eta Upsilon Chapter')} onChange={setField('hero_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Motto (shown on Home & History heroes)" id="hero_motto" value={get('hero_motto', 'In Hoc Signo Vinces')} onChange={setField('hero_motto')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Hero Heading" id="home_hero_heading" value={get('home_hero_heading', 'Sigma Chi Fraternity')} onChange={setField('home_hero_heading')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Hero Subheading" id="home_hero_subheading" value={get('home_hero_subheading')} onChange={setField('home_hero_subheading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div className="flex flex-col gap-4">
          <SectionLabel>Discover the Chapter Section</SectionLabel>
          <TextField label="Section Eyebrow" id="home_explore_eyebrow" value={get('home_explore_eyebrow', 'Explore')} onChange={setField('home_explore_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Section Heading" id="home_explore_heading" value={get('home_explore_heading', 'Discover the Chapter')} onChange={setField('home_explore_heading')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Card 1 Title" id="home_explore_card1_title" value={get('home_explore_card1_title', 'About Sigma Chi')} onChange={setField('home_explore_card1_title')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Card 2 Title" id="home_explore_card2_title" value={get('home_explore_card2_title', 'Brothers')} onChange={setField('home_explore_card2_title')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Card 3 Title" id="home_explore_card3_title" value={get('home_explore_card3_title', 'Recruitment')} onChange={setField('home_explore_card3_title')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div className="flex flex-col gap-4">
          <SectionLabel>Chapter News Section</SectionLabel>
          <TextField label="Section Eyebrow" id="home_news_eyebrow" value={get('home_news_eyebrow', 'Latest from the Chapter')} onChange={setField('home_news_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Section Heading" id="home_news_heading" value={get('home_news_heading', 'Chapter News')} onChange={setField('home_news_heading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div>
          <SectionLabel>Brother Quotes Section</SectionLabel>
          <div className="flex flex-col gap-4 mb-4">
            <TextField label="Section Eyebrow" id="home_quotes_eyebrow" value={get('home_quotes_eyebrow', 'Brother Testimonials')} onChange={setField('home_quotes_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Section Heading" id="home_quotes_heading" value={get('home_quotes_heading', 'In Their Own Words')} onChange={setField('home_quotes_heading')} onSave={saveField} saving={saving} saved={saved} />
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quotes (3 max)</p>
            {brotherQuotes.map((q, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Quote {i + 1}</span>
                  <button onClick={() => setBrotherQuotes(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Quote Text</label>
                  <textarea value={q.quote} rows={3} onChange={e => setBrotherQuotes(s => s.map((x, j) => j === i ? { ...x, quote: e.target.value } : x))}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {([['Name', 'name'], ['Role / Title', 'role'], ['Year / Class', 'year']] as [string, keyof BrotherQuote][]).map(([lbl, key]) => (
                    <div key={key} className="flex flex-col gap-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{lbl}</label>
                      <input value={q[key]} onChange={e => setBrotherQuotes(s => s.map((x, j) => j === i ? { ...x, [key]: e.target.value } : x))}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button
                onClick={() => { if (brotherQuotes.length < 3) setBrotherQuotes(s => [...s, { quote: '', name: '', year: '', role: '' }]) }}
                disabled={brotherQuotes.length >= 3}
                className="text-xs text-[#570000] font-semibold hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
              >
                + Add Quote
              </button>
              <JsonSaveBtn label="Save Quotes" saving={!!jsonSaving['home_brother_quotes']} saved={!!jsonSaved['home_brother_quotes']} onSave={() => saveJson('home_brother_quotes', brotherQuotes)} />
            </div>
          </div>
        </div>
      </div>
    ),

    // ── NEWS ──────────────────────────────────────────────────────────────────
    News: (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SectionLabel>News Page Hero</SectionLabel>
          <TextField label="Headline" id="news_hero_headline" value={get('news_hero_headline', 'Chapter News')} onChange={setField('news_hero_headline')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Subtitle" id="news_hero_subtitle" value={get('news_hero_subtitle', 'Stories, updates, and milestones from the Eta Upsilon Chapter.')} onChange={setField('news_hero_subtitle')} onSave={saveField} saving={saving} saved={saved} rows={2} />
          <TextField label="Scroll Label" id="news_hero_scroll" value={get('news_hero_scroll', 'Read Articles')} onChange={setField('news_hero_scroll')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div className="flex flex-col gap-4">
          <SectionLabel>Article Listing Section</SectionLabel>
          <TextField label="Eyebrow" id="news_section_eyebrow" value={get('news_section_eyebrow', 'Eta Upsilon Chapter')} onChange={setField('news_section_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Heading" id="news_section_heading" value={get('news_section_heading', 'Latest Articles')} onChange={setField('news_section_heading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
      </div>
    ),

    // ── FOOTER ───────────────────────────────────────────────────────────────
    Footer: (
      <div className="flex flex-col gap-4">
        <SectionLabel>Footer</SectionLabel>
        <TextField label="Motto" id="footer_motto" value={get('footer_motto', 'In Hoc Signo Vinces')} onChange={setField('footer_motto')} onSave={saveField} saving={saving} saved={saved} />
        <TextAreaField label="About Text" id="footer_about_text" value={get('footer_about_text', 'Building men of character, scholarship, and leadership at Texas A&M University since 1976.')} onChange={setField('footer_about_text')} onSave={saveField} saving={saving} saved={saved} rows={3} />
        <TextAreaField label="Social Follow Text" id="footer_follow_text" value={get('footer_follow_text', 'Follow the chapter for news, events, and brotherhood updates.')} onChange={setField('footer_follow_text')} onSave={saveField} saving={saving} saved={saved} rows={2} />
        <TextField label="Instagram URL" id="footer_instagram_url" value={get('footer_instagram_url', 'https://www.instagram.com/tamusigmachi/')} onChange={setField('footer_instagram_url')} onSave={saveField} saving={saving} saved={saved} />
        <TextField label="Facebook URL" id="footer_facebook_url" value={get('footer_facebook_url', 'https://www.facebook.com/TAMUSigmaChi/')} onChange={setField('footer_facebook_url')} onSave={saveField} saving={saving} saved={saved} />
        <TextField label="LinkedIn URL" id="footer_linkedin_url" value={get('footer_linkedin_url', '#')} onChange={setField('footer_linkedin_url')} onSave={saveField} saving={saving} saved={saved} />
      </div>
    ),

    // ── BROTHERS ─────────────────────────────────────────────────────────────
    Brothers: (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <SectionLabel>Hero</SectionLabel>
          <TextField label="Headline" id="brothers_hero_headline" value={get('brothers_hero_headline', 'The Men Behind It All')} onChange={setField('brothers_hero_headline')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Subtitle" id="brothers_hero_subtitle" value={get('brothers_hero_subtitle', 'A look into the individuals who shape our chapter culture and push each other to grow. This is what real brotherhood looks like.')} onChange={setField('brothers_hero_subtitle')} onSave={saveField} saving={saving} saved={saved} rows={2} />
          <TextField label="Scroll Label" id="brothers_hero_scroll" value={get('brothers_hero_scroll', 'Meet the Brothers')} onChange={setField('brothers_hero_scroll')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        {/* Meet the Chapter section text */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Meet the Chapter — Section Text</SectionLabel>
          <TextField label="Eyebrow" id="meet_chapter_eyebrow" value={get('meet_chapter_eyebrow', 'Eta Upsilon Chapter · Texas A&M')} onChange={setField('meet_chapter_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Heading" id="meet_chapter_heading" value={get('meet_chapter_heading', 'Meet the Chapter')} onChange={setField('meet_chapter_heading')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Body Text" id="meet_chapter_body" value={get('meet_chapter_body', 'Sigma Chi at Texas A&M is more than a fraternity — it is a brotherhood of individuals who challenge each other to lead, serve, and grow. These are the men who define our chapter.')} onChange={setField('meet_chapter_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
        </div>
        <Divider />
        {/* Meet the Chapter */}
        <div>
          <SectionLabel>Meet the Chapter — Leadership Cards</SectionLabel>
          {/* Hidden shared file input for member headshots */}
          <input ref={memberPhotoRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              const idx  = memberPhotoRef.current?.dataset.idx
              if (file && idx !== undefined) interceptMemberPhoto(Number(idx), file)
              e.target.value = ''
            }}
          />
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            <Reorder.Group axis="y" values={members} onReorder={setMembers} className="flex flex-col gap-4">
              {members.map((m, i) => (
                <MemberRow
                  key={m.id ?? i}
                  m={m}
                  i={i}
                  uploadingMember={uploadingMember}
                  memberPhotoRef={memberPhotoRef}
                  interceptMemberPhoto={interceptMemberPhoto}
                  setMembers={setMembers}
                />
              ))}
            </Reorder.Group>
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setMembers(s => [...s, { id: `m-${Date.now()}`, name: '', role: '', bio: '' }])}
                className="text-xs text-[#570000] font-semibold hover:underline">+ Add Member</button>
              <JsonSaveBtn label="Save Members" saving={!!jsonSaving['meet_the_chapter_members']} saved={!!jsonSaved['meet_the_chapter_members']} onSave={() => saveJson('meet_the_chapter_members', members)} />
            </div>
          </div>
        </div>

        <Divider />

        {/* Chapter Impact */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Brothers Beyond the Chapter — Section Text</SectionLabel>
          <TextField label="Eyebrow" id="impact_eyebrow" value={get('impact_eyebrow', 'Eta Upsilon Chapter · Texas A&M')} onChange={setField('impact_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Heading" id="impact_heading" value={get('impact_heading', 'Brothers Beyond the Chapter')} onChange={setField('impact_heading')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Subheading" id="impact_subheading" value={get('impact_subheading', 'Leaders in business, service, academics, and campus involvement.')} onChange={setField('impact_subheading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div className="flex flex-col gap-4">
          <SectionLabel>Brothers Beyond the Chapter — Sub-Labels</SectionLabel>
          <p className="text-xs text-gray-400 -mt-2">* The stat values (133, 3.41, etc.) can be changed on the <span className="font-medium">Stats</span> page.</p>
          <TextField label="Chapter Statistics Label" id="impact_stats_label" value={get('impact_stats_label', 'Chapter Statistics')} onChange={setField('impact_stats_label')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Campus Involvement Label" id="impact_campus_label" value={get('impact_campus_label', 'Campus Involvement')} onChange={setField('impact_campus_label')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Mosaic Gallery Label" id="impact_mosaic_label" value={get('impact_mosaic_label', 'Life in the Chapter')} onChange={setField('impact_mosaic_label')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        {/* Internships */}
        <div>
          <SectionLabel>Internships & Careers</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="Eyebrow" id="internships_eyebrow" value={get('internships_eyebrow', 'Where Brothers Work')} onChange={setField('internships_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Section Heading" id="internships_heading" value={get('internships_heading', 'Internships & Careers')} onChange={setField('internships_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Section Body Text" id="internships_body" value={get('internships_body', "Our brothers have gone on to intern and build careers at some of the most respected organizations across the country. These are a few of the places where Sigma Chi men have gained real-world experience.")} onChange={setField('internships_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
          {/* Hidden shared file inputs for logos */}
          <input ref={row1LogoRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              const idx  = row1LogoRef.current?.dataset.idx
              if (file && idx !== undefined) interceptLogoPhoto('row1', Number(idx), file)
              e.target.value = ''
            }}
          />
          <input ref={row2LogoRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              const idx  = row2LogoRef.current?.dataset.idx
              if (file && idx !== undefined) interceptLogoPhoto('row2', Number(idx), file)
              e.target.value = ''
            }}
          />
          {([
            ['Row 1 Companies', 'internships_row1', row1, setRow1, row1LogoRef, uploadingRow1] as const,
            ['Row 2 Companies', 'internships_row2', row2, setRow2, row2LogoRef, uploadingRow2] as const,
          ]).map(([label, id, rows, setRows, logoRef, uploading]) => (
            <div key={id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 mt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
              {rows.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  {/* Logo preview + upload button */}
                  <div
                    onClick={() => { if (logoRef.current) { logoRef.current.dataset.idx = String(i); logoRef.current.click() } }}
                    className="relative w-12 h-10 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-[#570000] transition shrink-0 bg-white overflow-hidden"
                    title="Click to upload logo"
                  >
                    {c.src ? (
                      <img src={c.src} alt={c.name} className="max-h-8 max-w-[44px] object-contain" />
                    ) : (
                      <span className="text-gray-400 text-[9px] text-center leading-tight">logo</span>
                    )}
                    {uploading === i && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="text-white text-[8px]">…</span>
                      </div>
                    )}
                  </div>
                  <input value={c.name} onChange={e => setRows(s => s.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} placeholder="Company name"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] flex-1" />
                  <button onClick={() => setRows(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none shrink-0">×</button>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <button onClick={() => setRows(s => [...s, { name: '', src: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Company</button>
                <JsonSaveBtn saving={!!jsonSaving[id]} saved={!!jsonSaved[id]} onSave={() => saveJson(id, rows)} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),

    // ── RECRUITMENT ───────────────────────────────────────────────────────────
    Recruitment: (
      <div className="flex flex-col gap-8">
        {/* Recruitment Hero */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Recruitment Hero</SectionLabel>
          <TextField label="Eyebrow (season label)" id="recruitment_hero_eyebrow" value={get('recruitment_hero_eyebrow', 'Fall 2026 Rush · Eta Upsilon Chapter')} onChange={setField('recruitment_hero_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Headline" id="recruitment_hero_headline" value={get('recruitment_hero_headline', 'Begin Your Brotherhood')} onChange={setField('recruitment_hero_headline')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Subtext" id="recruitment_hero_subtext" value={get('recruitment_hero_subtext', 'Join 133 brothers who chose character, scholarship, and leadership — a decision that lasts a lifetime.')} onChange={setField('recruitment_hero_subtext')} onSave={saveField} saving={saving} saved={saved} rows={2} />
          <TextField label="Primary CTA Button" id="recruitment_hero_cta_primary" value={get('recruitment_hero_cta_primary', 'Rush Now')} onChange={setField('recruitment_hero_cta_primary')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Secondary CTA Button" id="recruitment_hero_cta_secondary" value={get('recruitment_hero_cta_secondary', 'Meet the Chapter')} onChange={setField('recruitment_hero_cta_secondary')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Scroll Label" id="recruitment_hero_scroll" value={get('recruitment_hero_scroll', 'Learn More')} onChange={setField('recruitment_hero_scroll')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        {/* Rush Schedule */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Rush Schedule</SectionLabel>
          <TextField label="Season Label (e.g. Fall 2026)" id="rush_schedule_season" value={get('rush_schedule_season', 'Spring 2026')} onChange={setField('rush_schedule_season')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Section Heading" id="rush_schedule_heading" value={get('rush_schedule_heading', 'Rush Schedule')} onChange={setField('rush_schedule_heading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        {/* Why Rush */}
        <div>
          <SectionLabel>Why Rush Sigma Chi</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="Section Eyebrow" id="why_rush_eyebrow" value={get('why_rush_eyebrow', 'Eta Upsilon Chapter · Texas A&M')} onChange={setField('why_rush_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Section Heading" id="why_rush_heading" value={get('why_rush_heading', 'Why Rush Sigma Chi')} onChange={setField('why_rush_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Section Body Text" id="why_rush_body" value={get('why_rush_body', 'Joining Sigma Chi is one of the most impactful decisions you will make at Texas A&M. Here is what sets the Eta Upsilon Chapter apart.')} onChange={setField('why_rush_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 mt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason Cards (hover-flip cards)</p>
            {whyRushCards.map((c, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400">Card {c.num}</span>
                  <button onClick={() => setWhyRushCards(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <input value={c.title} onChange={e => setWhyRushCards(s => s.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} placeholder="Card title"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                <textarea value={c.body} rows={3} onChange={e => setWhyRushCards(s => s.map((x, j) => j === i ? { ...x, body: e.target.value } : x))} placeholder="Card body text"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                <input value={c.quoteText ?? ''} onChange={e => setWhyRushCards(s => s.map((x, j) => j === i ? { ...x, quoteText: e.target.value } : x))} placeholder="Quote text (optional)"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                <input value={c.quoteAuthor ?? ''} onChange={e => setWhyRushCards(s => s.map((x, j) => j === i ? { ...x, quoteAuthor: e.target.value } : x))} placeholder="Quote author (optional)"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setWhyRushCards(s => [...s, { num: String(s.length + 1).padStart(2, '0'), title: '', body: '' }])}
                className="text-xs text-[#570000] font-semibold hover:underline">+ Add Card</button>
              <JsonSaveBtn label="Save Cards" saving={!!jsonSaving['why_rush_cards']} saved={!!jsonSaved['why_rush_cards']} onSave={() => saveJson('why_rush_cards', whyRushCards)} />
            </div>
          </div>
        </div>

        <Divider />

        {/* Rush Team */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Rush Team</SectionLabel>
          <TextField label="Section Heading" id="rush_team_heading" value={get('rush_team_heading', 'Fall 2026 Recruitment Team')} onChange={setField('rush_team_heading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        {/* Interest Form */}
        <div>
          <SectionLabel>Interest Form</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="Eyebrow (e.g. season)" id="pnm_eyebrow" value={get('pnm_eyebrow', 'Spring 2026 Rush · Eta Upsilon Chapter')} onChange={setField('pnm_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Heading" id="pnm_heading" value={get('pnm_heading', 'Express Your Interest')} onChange={setField('pnm_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Body Text" id="pnm_body" value={get('pnm_body', 'Fill out the form and a member of our recruitment team will reach out to you personally before Rush begins.')} onChange={setField('pnm_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
            <TextField label="Success Heading" id="pnm_success_heading" value={get('pnm_success_heading', "You're on the list.")} onChange={setField('pnm_success_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Success Body Text" id="pnm_success_body" value={get('pnm_success_body', 'A brother will reach out to you shortly. We look forward to meeting you during Rush.')} onChange={setField('pnm_success_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
        </div>
      </div>
    ),

    // ── HOUSE CAMPAIGN ───────────────────────────────────────────────────────
    'House Campaign': (
      <div className="flex flex-col gap-8">
        <div>
          <SectionLabel>Hero Section</SectionLabel>
          <p className="text-xs text-gray-400 mb-4">The headline always reads "The Next [Years] Years" — edit the years count in the Stats page.</p>
          <div className="flex flex-col gap-4">
            <TextField label="Hero Eyebrow" id="house_hero_eyebrow" value={get('house_hero_eyebrow', 'The House Campaign · Eta Upsilon Chapter')} onChange={setField('house_hero_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Hero Subheading" id="house_hero_subheading" value={get('house_hero_subheading', "This is what we've built in this house. Imagine what we build in the next one.")} onChange={setField('house_hero_subheading')} onSave={saveField} saving={saving} saved={saved} rows={2} />
            <TextAreaField label="Hero Body Text" id="house_hero_body" value={get('house_hero_body', 'For [Years] years, Eta Upsilon has shaped leaders, brothers, and lifelong bonds at Texas A&M. The House Campaign is about more than a building — it is about creating a home for the next generation of Sigma Chi.')} onChange={setField('house_hero_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
        </div>

        <Divider />

        <div>
          <SectionLabel>Built for Brotherhood Section</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="Section Eyebrow" id="house_vision_eyebrow" value={get('house_vision_eyebrow', 'The Campaign Vision')} onChange={setField('house_vision_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Section Heading" id="house_vision_heading" value={get('house_vision_heading', 'Built for Brotherhood, Designed to Last')} onChange={setField('house_vision_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Section Body Text" id="house_vision_body" value={get('house_vision_body', 'Every space in the new house is designed with purpose — to support the brothers who live there and honor the chapter that came before them.')} onChange={setField('house_vision_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 mt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Vision Cards</p>
            {visionCards.map((c, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <span className="text-xs font-semibold text-gray-400">Card {c.num}</span>
                <input value={c.title} onChange={e => setVisionCards(s => s.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} placeholder="Card title"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                <textarea value={c.body} rows={3} onChange={e => setVisionCards(s => s.map((x, j) => j === i ? { ...x, body: e.target.value } : x))} placeholder="Card body"
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
              </div>
            ))}
            <div className="flex justify-end pt-2 border-t border-gray-100">
              <JsonSaveBtn label="Save Vision Cards" saving={!!jsonSaving['house_vision_cards']} saved={!!jsonSaved['house_vision_cards']} onSave={() => saveJson('house_vision_cards', visionCards)} />
            </div>
          </div>
        </div>

        <Divider />

        <div className="flex flex-col gap-4">
          <SectionLabel>Gallery Section</SectionLabel>
          <TextField label="Gallery Eyebrow" id="house_gallery_label" value={get('house_gallery_label', 'Inside the House')} onChange={setField('house_gallery_label')} onSave={saveField} saving={saving} saved={saved} />
          <p className="text-xs text-gray-400 -mt-1">Photo caption labels shown as overlay text on each gallery image:</p>
          <TextField label="Aerial Photo Caption" id="house_photo_label_aerial" value={get('house_photo_label_aerial', 'The House')} onChange={setField('house_photo_label_aerial')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Great Room Caption" id="house_photo_label_great_room" value={get('house_photo_label_great_room', 'The Great Room')} onChange={setField('house_photo_label_great_room')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Basketball Court Caption" id="house_photo_label_court" value={get('house_photo_label_court', 'Basketball Court')} onChange={setField('house_photo_label_court')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Chapter Room Caption" id="house_photo_label_chapter_room" value={get('house_photo_label_chapter_room', 'Chapter Room')} onChange={setField('house_photo_label_chapter_room')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Ceremony Space Caption" id="house_photo_label_ceremony" value={get('house_photo_label_ceremony', 'Ceremony Space')} onChange={setField('house_photo_label_ceremony')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />
        <div>
          <SectionLabel>Alumni CTA Section</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="CTA Eyebrow" id="house_cta_eyebrow" value={get('house_cta_eyebrow', 'Alumni Leadership · Eta Upsilon')} onChange={setField('house_cta_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="CTA Heading" id="house_cta_heading" value={get('house_cta_heading', 'Help Build the Future of Eta Upsilon')} onChange={setField('house_cta_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="CTA Body Text" id="house_cta_body" value={get('house_cta_body', 'Your support invests in the men this chapter produces, the traditions we protect, and the legacy we carry forward.')} onChange={setField('house_cta_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
            <TextField label="Primary Button Label" id="house_cta_button_primary" value={get('house_cta_button_primary', 'Support the House Campaign')} onChange={setField('house_cta_button_primary')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Secondary Button Label" id="house_cta_button_secondary" value={get('house_cta_button_secondary', 'Contact Alumni Leadership')} onChange={setField('house_cta_button_secondary')} onSave={saveField} saving={saving} saved={saved} />
          </div>
        </div>

      </div>
    ),

    // ── CONTACT ───────────────────────────────────────────────────────────────
    Contact: (
      <div className="flex flex-col gap-8">
        <div>
          <SectionLabel>Contact Page Header</SectionLabel>
          <div className="flex flex-col gap-4">
            <TextField label="Page Eyebrow" id="contact_page_eyebrow" value={get('contact_page_eyebrow', 'Eta Upsilon Chapter · Texas A&M University')} onChange={setField('contact_page_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Page Heading" id="contact_page_heading" value={get('contact_page_heading', 'Contact Us')} onChange={setField('contact_page_heading')} onSave={saveField} saving={saving} saved={saved} />
            <TextAreaField label="Page Description" id="contact_page_body" value={get('contact_page_body', 'Reach out to our chapter leadership directly. We are happy to answer questions about recruitment, alumni affairs, or anything else.')} onChange={setField('contact_page_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
          </div>
        </div>

        <Divider />

        <div>
          <SectionLabel>Leadership Contacts</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            {contacts.map((c, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Contact {i + 1}</span>
                  <button onClick={() => setContacts(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {([['Name', 'name'], ['Role / Title', 'role'], ['Email', 'email']] as [string, keyof Contact][]).map(([lbl, key]) => (
                    <div key={key} className="flex flex-col gap-1">
                      <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{lbl}</label>
                      <input value={c[key]} onChange={e => setContacts(s => s.map((x, j) => j === i ? { ...x, [key]: e.target.value } : x))}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setContacts(s => [...s, { name: '', role: '', email: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Contact</button>
              <JsonSaveBtn label="Save Contacts" saving={!!jsonSaving['contact_contacts']} saved={!!jsonSaved['contact_contacts']} onSave={() => saveJson('contact_contacts', contacts)} />
            </div>
          </div>
        </div>
      </div>
    ),

    // ── LEGAL ─────────────────────────────────────────────────────────────────
    Legal: (
      <div className="flex flex-col gap-8">
        {([
          ['Privacy Policy Sections', 'privacy_policy_sections', privacySections, setPrivacySections],
          ['Terms of Use Sections',   'terms_sections',           termsSections,   setTermsSections],
        ] as [string, string, Section[], React.Dispatch<React.SetStateAction<Section[]>>][]).map(([label, id, sections, setSections]) => (
          <div key={id}>
            <SectionLabel>{label}</SectionLabel>
            <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
              {sections.map((s, i) => (
                <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Section {i + 1}</span>
                    <button onClick={() => setSections(prev => prev.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                  </div>
                  <input value={s.heading} onChange={e => setSections(prev => prev.map((x, j) => j === i ? { ...x, heading: e.target.value } : x))} placeholder="Section heading"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                  <textarea value={s.body ?? ''} rows={4} onChange={e => setSections(prev => prev.map((x, j) => j === i ? { ...x, body: e.target.value } : x))} placeholder="Section body text"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Bullet Points (one per line, optional)</label>
                    <textarea
                      value={(s.bullets ?? []).join('\n')}
                      rows={3}
                      onChange={e => setSections(prev => prev.map((x, j) => j === i ? { ...x, bullets: e.target.value ? e.target.value.split('\n') : undefined } : x))}
                      placeholder="First bullet&#10;Second bullet&#10;Third bullet"
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none"
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <button onClick={() => setSections(prev => [...prev, { heading: '', body: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Section</button>
                <JsonSaveBtn label="Save Sections" saving={!!jsonSaving[id]} saved={!!jsonSaved[id]} onSave={() => saveJson(id, sections)} />
              </div>
            </div>
          </div>
        ))}
      </div>
    ),

    // ── HISTORY ───────────────────────────────────────────────────────────────
    History: (
      <div className="flex flex-col gap-8">

        {/* 1 — Hero */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Hero</SectionLabel>
          <TextField label="Headline" id="history_hero_headline" value={get('history_hero_headline', 'Our History')} onChange={setField('history_hero_headline')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Subtitle" id="history_hero_subtitle" value={get('history_hero_subtitle', 'From a single act of principle at Miami University in 1855, seven men built a fraternity that has endured for over 170 years.')} onChange={setField('history_hero_subtitle')} onSave={saveField} saving={saving} saved={saved} rows={2} />
        </div>
        <Divider />

        {/* 2 — Founding Section header */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Founding Section</SectionLabel>
          <TextField label="Eyebrow" id="history_founding_eyebrow" value={get('history_founding_eyebrow', 'June 28, 1855 · Oxford, Ohio')} onChange={setField('history_founding_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Heading" id="history_founding_heading" value={get('history_founding_heading', 'A Fraternity Born from Principle')} onChange={setField('history_founding_heading')} onSave={saveField} saving={saving} saved={saved} />
        </div>
        <Divider />

        {/* 3 — Story Beats */}
        <div>
          <SectionLabel>Founding Timeline Beats</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            {storyBeats.map((beat, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Beat {i + 1}</span>
                  <button onClick={() => setStoryBeats(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Year / Date</label>
                  <input value={beat.year} onChange={e => setStoryBeats(s => s.map((x, j) => j === i ? { ...x, year: e.target.value } : x))} placeholder="e.g. Autumn 1854"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Headline</label>
                  <input value={beat.headline} onChange={e => setStoryBeats(s => s.map((x, j) => j === i ? { ...x, headline: e.target.value } : x))} placeholder="e.g. A vote on principle"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Body Text</label>
                  <textarea value={beat.body} rows={3} onChange={e => setStoryBeats(s => s.map((x, j) => j === i ? { ...x, body: e.target.value } : x))}
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setStoryBeats(s => [...s, { year: '', headline: '', body: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Beat</button>
              <JsonSaveBtn label="Save Beats" saving={!!jsonSaving['history_story_beats']} saved={!!jsonSaved['history_story_beats']} onSave={() => saveJson('history_story_beats', storyBeats)} />
            </div>
          </div>
        </div>
        <Divider />

        {/* 4 — Founding Quote Block */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Founding Quote Block</SectionLabel>
          <TextField label="Quote Label" id="history_quote_label" value={get('history_quote_label', 'The Moment It Began')} onChange={setField('history_quote_label')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Quote Text" id="history_quote_text" value={get('history_quote_text', "I didn't join this fraternity to be anyone's tool.")} onChange={setField('history_quote_text')} onSave={saveField} saving={saving} saved={saved} rows={2} />
          <TextField label="Quote Attribution" id="history_quote_attr" value={get('history_quote_attr', '— Benjamin Piatt Runkle, February 1855')} onChange={setField('history_quote_attr')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Quote Context Paragraph" id="history_quote_context" value={get('history_quote_context', 'The expulsion became a founding. Six men chose to build something new — a fraternity where character, not politics, determines membership.')} onChange={setField('history_quote_context')} onSave={saveField} saving={saving} saved={saved} rows={3} />
        </div>
        <Divider />

        {/* 5 — The Men Who Built It (Founders) */}
        <div>
          <SectionLabel>The Men Who Built It — Founders</SectionLabel>
          <div className="flex flex-col gap-3 mb-3">
            <TextField label="Section Title" id="history_team_title" value={get('history_team_title', 'The Men Who Built It')} onChange={setField('history_team_title')} onSave={saveField} saving={saving} saved={saved} />
            <TextField label="Section Description" id="history_team_description" value={get('history_team_description', 'The Seven Founders')} onChange={setField('history_team_description')} onSave={saveField} saving={saving} saved={saved} />
          </div>
          <input ref={founderPhotoRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              const idx  = founderPhotoRef.current?.dataset.idx
              if (file && idx !== undefined) setPendingCrop({ kind: 'founder', idx: Number(idx), file })
              e.target.value = ''
            }}
          />
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            {founders.map((f, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Founder {i + 1}</span>
                  <button onClick={() => setFounders(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="flex items-center gap-4">
                  <div onClick={() => { if (founderPhotoRef.current) { founderPhotoRef.current.dataset.idx = String(i); founderPhotoRef.current.click() } }}
                    className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-[#570000] transition shrink-0">
                    {uploadingMember === i
                      ? <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><span className="text-white text-[9px]">…</span></div>
                      : f.image ? <img src={f.image} alt={f.name} className="w-full h-full object-cover" />
                      : <span className="text-gray-400 text-[10px] text-center leading-tight px-1">Photo</span>}
                  </div>
                  <button onClick={() => { if (founderPhotoRef.current) { founderPhotoRef.current.dataset.idx = String(i); founderPhotoRef.current.click() } }}
                    className="text-sm text-[#570000] hover:underline">{f.image ? 'Replace photo' : 'Upload photo'}</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Name</label>
                    <input value={f.name} onChange={e => setFounders(s => s.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Descriptor / Position</label>
                    <input value={f.position} onChange={e => setFounders(s => s.map((x, j) => j === i ? { ...x, position: e.target.value } : x))}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setFounders(s => [...s, { name: '', position: '', image: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Founder</button>
              <JsonSaveBtn label="Save Founders" saving={!!jsonSaving['history_founders']} saved={!!jsonSaved['history_founders']} onSave={() => saveJson('history_founders', founders)} />
            </div>
          </div>
        </div>
        <Divider />

        {/* 6 — Built to Last section header */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Built to Last — Section Header</SectionLabel>
          <TextField label="Eyebrow" id="history_legacy_eyebrow" value={get('history_legacy_eyebrow', 'The Sigma Chi Legacy')} onChange={setField('history_legacy_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Heading" id="history_legacy_heading" value={get('history_legacy_heading', 'Built to Last')} onChange={setField('history_legacy_heading')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Body Text" id="history_legacy_body" value={get('history_legacy_body', 'From a single chapter at Miami University to one of the largest fraternities in North America — 170 years of friendship, justice, and learning.')} onChange={setField('history_legacy_body')} onSave={saveField} saving={saving} saved={saved} rows={3} />
        </div>
        <Divider />

        {/* 7 — Stat Cards */}
        <div>
          <SectionLabel>Built to Last — Stat Cards</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
            {legacyStats.map((stat, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex flex-col gap-1 w-28 shrink-0">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Value</label>
                  <input value={stat.value} onChange={e => setLegacyStats(s => s.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} placeholder="e.g. 1855"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Label</label>
                  <input value={stat.label} onChange={e => setLegacyStats(s => s.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="e.g. Year Founded"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                </div>
                <button onClick={() => setLegacyStats(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none mt-4 shrink-0">×</button>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setLegacyStats(s => [...s, { value: '', label: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Stat</button>
              <JsonSaveBtn label="Save Stats" saving={!!jsonSaving['history_legacy_stats']} saved={!!jsonSaved['history_legacy_stats']} onSave={() => saveJson('history_legacy_stats', legacyStats)} />
            </div>
          </div>
        </div>
        <Divider />

        {/* 8 — Timeline Events */}
        <div>
          <SectionLabel>Built to Last — Timeline Events</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            {timelineEvents.map((evt, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Event {i + 1}</span>
                  <button onClick={() => setTimelineEvents(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Year</label>
                    <input value={evt.year} onChange={e => setTimelineEvents(s => s.map((x, j) => j === i ? { ...x, year: e.target.value } : x))} placeholder="e.g. 1855"
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Event Name</label>
                    <input value={evt.event} onChange={e => setTimelineEvents(s => s.map((x, j) => j === i ? { ...x, event: e.target.value } : x))} placeholder="e.g. Founding"
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Detail Text</label>
                  <textarea value={evt.detail} rows={2} onChange={e => setTimelineEvents(s => s.map((x, j) => j === i ? { ...x, detail: e.target.value } : x))}
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setTimelineEvents(s => [...s, { year: '', event: '', detail: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Event</button>
              <JsonSaveBtn label="Save Timeline" saving={!!jsonSaving['history_timeline_events']} saved={!!jsonSaved['history_timeline_events']} onSave={() => saveJson('history_timeline_events', timelineEvents)} />
            </div>
          </div>
        </div>
        <Divider />

        {/* 9 — Motto Section text */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Motto Section ("In Hoc Signo Vinces")</SectionLabel>
          <TextField label="Eyebrow" id="history_motto_eyebrow" value={get('history_motto_eyebrow', 'The Motto · The Symbol')} onChange={setField('history_motto_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextField label="Translation" id="history_motto_translation" value={get('history_motto_translation', 'In This Sign You Shall Conquer')} onChange={setField('history_motto_translation')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Context Paragraph" id="history_motto_context" value={get('history_motto_context', 'Constantine marched under this banner at Milvian Bridge in 312 A.D. Runkle chose it for the same reason — conviction, not power, carries men through adversity. He built the White Cross badge with that symbolism at its center.')} onChange={setField('history_motto_context')} onSave={saveField} saving={saving} saved={saved} rows={3} />
        </div>
        <Divider />

        {/* 10 — Motto Pillars */}
        <div>
          <SectionLabel>Motto Section — Pillars (Friendship, Justice, Learning)</SectionLabel>
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
            {pillars.map((pillar, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pillar {i + 1}</span>
                  <button onClick={() => setPillars(s => s.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition text-lg leading-none">×</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Label</label>
                  <input value={pillar.label} onChange={e => setPillars(s => s.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="e.g. Friendship"
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Body Text</label>
                  <textarea value={pillar.body} rows={2} onChange={e => setPillars(s => s.map((x, j) => j === i ? { ...x, body: e.target.value } : x))}
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button onClick={() => setPillars(s => [...s, { label: '', body: '' }])} className="text-xs text-[#570000] font-semibold hover:underline">+ Add Pillar</button>
              <JsonSaveBtn label="Save Pillars" saving={!!jsonSaving['history_pillars']} saved={!!jsonSaved['history_pillars']} onSave={() => saveJson('history_pillars', pillars)} />
            </div>
          </div>
        </div>
        <Divider />

        {/* 11 — Eta Upsilon at Texas A&M */}
        <div className="flex flex-col gap-4">
          <SectionLabel>Eta Upsilon at Texas A&M Section</SectionLabel>
          <p className="text-xs text-gray-400 -mt-2 mb-2">The heading "X Years at Texas A&M" uses the years value from the Stats page.</p>
          <TextField label="Eyebrow" id="history_eta_eyebrow" value={get('history_eta_eyebrow', 'Eta Upsilon Chapter · Texas A&M University')} onChange={setField('history_eta_eyebrow')} onSave={saveField} saving={saving} saved={saved} />
          <TextAreaField label="Body Paragraph 1" id="history_eta_body1" value={get('history_eta_body1', 'Chartered on February 21, 1976 from Phi Sigma Chi, Eta Upsilon brought the Sigma Chi tradition to College Station. What began as a small founding class has grown into one of the most recognized chapters on campus.')} onChange={setField('history_eta_body1')} onSave={saveField} saving={saving} saved={saved} rows={4} />
          <TextAreaField label="Body Paragraph 2" id="history_eta_body2" value={get('history_eta_body2', 'Every brother who wears the White Cross at Texas A&M is part of a 170-year chain — men who chose to stand for something and built a brotherhood that lasts a lifetime.')} onChange={setField('history_eta_body2')} onSave={saveField} saving={saving} saved={saved} rows={4} />
        </div>

      </div>
    ),
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Tab bar */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max min-w-full gap-1 rounded-xl bg-gray-100 p-1">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={[
              'min-h-11 whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              activeTab === tab
                ? 'bg-white text-[#570000] shadow-sm'
                : 'text-gray-500 hover:text-gray-700',
            ].join(' ')}
          >
            {tab}
          </button>
        ))}
        </div>
      </div>

      {/* Tab content */}
      <div>{TAB_CONTENT[activeTab]}</div>

      {/* Crop modal — rendered over everything */}
      {pendingCrop && (
        <ImageCropModal
          file={pendingCrop.file}
          aspectRatio={pendingCrop.kind === 'logo' ? undefined : 1}
          circularCrop={pendingCrop.kind === 'member' || pendingCrop.kind === 'founder'}
          onApply={handleCropApply}
          onCancel={() => setPendingCrop(null)}
        />
      )}
    </div>
  )
}

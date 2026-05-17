'use client'

import { useState } from 'react'

interface Submission {
  id: string
  first_name: string
  last_name: string
  hometown_city: string | null
  phone: string
  email: string
  instagram: string | null
  address: string | null
  submitted_at: string
  notes: string | null
  category: 'good' | 'bad' | 'going_to_bid' | 'bidded' | null
  bid_date: string | null
  bid_status: 'accepted' | 'denied' | 'still_deciding' | null
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return null
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function SubmissionCard({
  s,
  onCategory,
  onNoteSave,
  onDelete,
  onBidDate,
  onBidStatus,
  showText,
  smsMessage,
}: {
  s: Submission
  onCategory: (id: string, cat: Submission['category'], bidDate?: string | null) => void
  onNoteSave: (id: string, note: string) => void
  onDelete: (id: string) => void
  onBidDate: (id: string, date: string) => void
  onBidStatus: (id: string, status: 'accepted' | 'denied' | 'still_deciding' | null) => void
  showText: boolean
  smsMessage: string
}) {
  const [editingNote, setEditingNote] = useState(false)
  const [draft, setDraft] = useState(s.notes ?? '')

  function save() {
    onNoteSave(s.id, draft)
    setEditingNote(false)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-4 sm:px-5 flex flex-col gap-2 min-w-0">
      {/* Top row — name + date */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-medium text-gray-800">{s.first_name} {s.last_name}</span>
          <span className="break-words text-xs text-gray-500">{s.email}</span>
        </div>
        <span className="text-xs text-gray-400 shrink-0">{new Date(s.submitted_at).toLocaleDateString()}</span>
      </div>

      {/* Phone + Instagram + hometown + address */}
      <div className="flex gap-4 text-xs text-gray-500 flex-wrap">
        <span className="break-words">{s.phone}</span>
        {s.hometown_city && <span className="break-words text-gray-600">Hometown: {s.hometown_city}</span>}
        {s.instagram && (
          <a
            href={`https://instagram.com/${s.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#570000] hover:underline"
          >
            @{s.instagram}
          </a>
        )}
        {s.address && <span className="break-words text-gray-400">{s.address}</span>}
      </div>

      {/* Bid date display for bidded */}
      {s.category === 'bidded' && s.bid_date && (
        <p className="text-xs font-semibold text-purple-700">
          Bidded on {formatDate(s.bid_date)}
        </p>
      )}

      {/* Bid status selector — Bidded only */}
      {s.category === 'bidded' && (
        <div className="flex items-center gap-2 flex-wrap">
          {(['accepted', 'denied', 'still_deciding'] as const).map(status => {
            const active = s.bid_status === status
            const labels: Record<string, string> = { accepted: 'Accepted', denied: 'Denied', still_deciding: 'Still Deciding' }
            const styles: Record<string, string> = {
              accepted:      active ? 'bg-green-600 text-white border-green-600'   : 'text-green-700 border-green-200 hover:bg-green-50',
              denied:        active ? 'bg-red-600 text-white border-red-600'       : 'text-red-600 border-red-200 hover:bg-red-50',
              still_deciding: active ? 'bg-amber-500 text-white border-amber-500' : 'text-amber-600 border-amber-200 hover:bg-amber-50',
            }
            return (
              <button
                key={status}
                onClick={() => onBidStatus(s.id, active ? null : status)}
                className={`text-xs font-medium border px-2.5 py-1.5 rounded-lg transition ${styles[status]}`}
              >
                {labels[status]}
              </button>
            )
          })}
        </div>
      )}

      {/* Bid date picker for going_to_bid */}
      {s.category === 'going_to_bid' && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-gray-500 shrink-0">Bid date:</label>
          <input
            type="date"
            value={s.bid_date ?? ''}
            onChange={e => onBidDate(s.id, e.target.value)}
            className="border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-[#570000] focus:ring-1 focus:ring-[#570000]/20"
          />
        </div>
      )}

      {/* Notes */}
      <div>
        {editingNote ? (
          <div className="flex gap-2 items-center">
            <input
              autoFocus
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditingNote(false) }}
              className="border border-gray-200 rounded px-2 py-1 text-xs flex-1 outline-none focus:border-[#570000]"
            />
            <button onClick={save} className="text-[#570000] text-xs font-medium">Save</button>
            <button onClick={() => setEditingNote(false)} className="text-gray-400 text-xs">×</button>
          </div>
        ) : (
          <button
            onClick={() => { setDraft(s.notes ?? ''); setEditingNote(true) }}
            className="text-left text-gray-400 hover:text-[#570000] text-xs transition-colors"
          >
            {s.notes || <span className="italic">Add note…</span>}
          </button>
        )}
      </div>

      {/* Action row */}
      <div className="flex items-center gap-2 pt-1 flex-wrap">
        {/* Text button — Good PNMs only */}
        {showText && (
          <a
            href={`sms:${s.phone}${smsMessage ? `?body=${encodeURIComponent(smsMessage)}` : ''}`}
            className="inline-flex items-center gap-1 text-xs font-semibold bg-[#570000] text-white px-3 py-1.5 rounded-lg hover:bg-[#6e0000] transition"
          >
            Text
          </a>
        )}

        {/* Move to Responses */}
        {s.category !== null && (
          <button
            onClick={() => onCategory(s.id, null, null)}
            className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition"
          >
            ↩ Responses
          </button>
        )}

        {/* Good */}
        {s.category !== 'good' && (
          <button
            onClick={() => onCategory(s.id, 'good', null)}
            className="text-xs text-green-700 border border-green-200 px-2.5 py-1.5 rounded-lg hover:bg-green-50 transition"
          >
            Good
          </button>
        )}

        {/* Bad */}
        {s.category !== 'bad' && (
          <button
            onClick={() => onCategory(s.id, 'bad', null)}
            className="text-xs text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition"
          >
            Bad
          </button>
        )}

        {/* Going to Bid — only available from Good */}
        {s.category === 'good' && (
          <button
            onClick={() => onCategory(s.id, 'going_to_bid', null)}
            className="text-xs text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 transition"
          >
            Going to Bid
          </button>
        )}

        {/* Bidded — only available from Going to Bid, auto-records today */}
        {s.category === 'going_to_bid' && (
          <button
            onClick={() => onCategory(s.id, 'bidded', new Date().toISOString().slice(0, 10))}
            className="text-xs text-purple-600 border border-purple-200 px-2.5 py-1.5 rounded-lg hover:bg-purple-50 transition"
          >
            Bidded
          </button>
        )}

        {/* Remove */}
        <button
          onClick={() => onDelete(s.id)}
          className="text-xs text-red-500 hover:text-red-700 transition ml-auto"
        >
          Remove
        </button>
      </div>
    </div>
  )
}

function SectionHeading({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="text-base font-semibold text-gray-800">{label}</h3>
      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>{count}</span>
    </div>
  )
}

export default function RecruitmentClient({ initialSubmissions }: { initialSubmissions: Submission[] }) {
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions)
  const [search, setSearch] = useState('')
  const [smsMessage, setSmsMessage] = useState('')
  const [goingToBidMessage, setGoingToBidMessage] = useState('')
  const [biddedMessage, setBiddedMessage] = useState('')
  const [clearing, setClearing] = useState(false)

  const q = search.toLowerCase()
  const matches = (s: Submission) =>
    s.first_name.toLowerCase().includes(q) ||
    s.last_name.toLowerCase().includes(q) ||
    s.email.toLowerCase().includes(q) ||
    (s.hometown_city ?? '').toLowerCase().includes(q) ||
    (s.instagram ?? '').toLowerCase().includes(q)

  const responses    = submissions.filter(s => s.category === null          && matches(s))
  const good         = submissions.filter(s => s.category === 'good'        && matches(s))
  const bad          = submissions.filter(s => s.category === 'bad'         && matches(s))
  const goingToBid   = submissions.filter(s => s.category === 'going_to_bid' && matches(s))
  const bidded       = submissions.filter(s => s.category === 'bidded'      && matches(s))

  async function updateSubmission(id: string, updates: Partial<Pick<Submission, 'category' | 'bid_date' | 'bid_status' | 'notes'>>) {
    const res = await fetch('/api/admin/update-submission', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to update submission.')
    return {
      ...body.submission,
      bid_date: body.submission?.bid_date ?? null,
      bid_status: body.submission?.bid_status ?? null,
    } as Submission
  }

  async function setCategory(id: string, category: Submission['category'], bidDate?: string | null) {
    const previous = submissions
    setSubmissions(prev => prev.map(s =>
      s.id === id ? { ...s, category, bid_date: bidDate ?? null } : s
    ))
    try {
      const updates: Partial<Pick<Submission, 'category' | 'bid_date'>> = { category }
      if (bidDate) updates.bid_date = bidDate
      const updated = await updateSubmission(id, updates)
      setSubmissions(prev => prev.map(s => s.id === id ? updated : s))
    } catch (error) {
      setSubmissions(previous)
      alert(error instanceof Error ? error.message : 'Unable to update submission.')
    }
  }

  async function setBidDate(id: string, date: string) {
    const previous = submissions
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, bid_date: date } : s))
    try {
      const updated = await updateSubmission(id, { bid_date: date })
      setSubmissions(prev => prev.map(s => s.id === id ? updated : s))
    } catch (error) {
      setSubmissions(previous)
      alert(error instanceof Error ? error.message : 'Unable to update submission.')
    }
  }

  async function setBidStatus(id: string, status: 'accepted' | 'denied' | 'still_deciding' | null) {
    const previous = submissions
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, bid_status: status } : s))
    try {
      const updated = await updateSubmission(id, { bid_status: status })
      setSubmissions(prev => prev.map(s => s.id === id ? updated : s))
    } catch (error) {
      setSubmissions(previous)
      alert(error instanceof Error ? error.message : 'Unable to update submission.')
    }
  }

  async function saveNote(id: string, note: string) {
    try {
      const updated = await updateSubmission(id, { notes: note })
      setSubmissions(prev => prev.map(s => s.id === id ? updated : s))
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to update submission.')
    }
  }

  async function clearAllSubmissions() {
    const first = confirm(
      '⚠️ YEAR-END RESET\n\nThis will permanently delete ALL recruitment submissions — every response, categorization, bid date, and status across all sections.\n\nThis cannot be undone. Are you sure you want to clear everything?'
    )
    if (!first) return

    const second = confirm(
      'Are you absolutely sure?\n\nAll submissions will be gone forever. This is typically done at the start of a new recruitment cycle.'
    )
    if (!second) return

    setClearing(true)
    const res = await fetch('/api/admin/clear-submissions', { method: 'DELETE' })
    setClearing(false)
    if (!res.ok) { const { error } = await res.json(); alert(error); return }
    setSubmissions([])
  }

  async function deleteSubmission(id: string) {
    if (!confirm('Remove this submission? This cannot be undone.')) return
    const res = await fetch('/api/admin/delete-submission', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (!res.ok) { const { error } = await res.json(); alert(error); return }
    setSubmissions(prev => prev.filter(s => s.id !== id))
  }

  function downloadCSV() {
    const headers = ['First Name', 'Last Name', 'Hometown City', 'Phone', 'Email', 'Instagram', 'Address', 'Submitted At', 'Category', 'Bid Date', 'Bid Status', 'Notes']
    const rows = submissions.map(s => [
      s.first_name, s.last_name, s.hometown_city ?? '', s.phone, s.email,
      s.instagram ?? '', s.address ?? '',
      new Date(s.submitted_at).toLocaleString(),
      s.category ?? 'uncategorized',
      s.bid_date ?? '',
      s.bid_status ?? '',
      s.notes ?? '',
    ])
    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `recruitment-signups-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const cardProps = (showText: boolean, msg?: string) => ({
    onCategory: setCategory,
    onNoteSave: saveNote,
    onDelete: deleteSubmission,
    onBidDate: setBidDate,
    onBidStatus: setBidStatus,
    showText,
    smsMessage: msg ?? smsMessage,
  })

  return (
    <div className="flex flex-col gap-8">

      {/* Search + Export */}
      <div className="flex gap-3 items-center justify-between flex-wrap">
        <input
          type="search"
          placeholder="Search by name, hometown, email, or Instagram…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full min-w-0 border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] sm:w-72"
        />
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <button
            onClick={downloadCSV}
            className="min-h-11 flex-1 text-sm border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition sm:flex-none"
          >
            ↓ Export CSV
          </button>
          <button
            onClick={clearAllSubmissions}
            disabled={clearing || submissions.length === 0}
            className="min-h-11 flex-1 text-sm border border-red-200 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition sm:flex-none"
          >
            {clearing ? 'Clearing…' : 'Year-End Reset'}
          </button>
        </div>
      </div>

      {/* ── Responses ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading label="Responses" count={responses.length} color="bg-gray-100 text-gray-600" />
        {responses.length > 0
          ? responses.map(s => <SubmissionCard key={s.id} s={s} {...cardProps(false)} />)
          : <p className="text-sm text-gray-400 py-4 text-center">{search ? 'No matches.' : 'No uncategorized submissions.'}</p>
        }
      </div>

      {/* ── Good PNMs ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading label="Good PNMs" count={good.length} color="bg-green-100 text-green-700" />
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Message <span className="font-normal text-gray-400">(pre-filled when you tap Text)</span>
          </label>
          <textarea
            value={smsMessage}
            onChange={e => setSmsMessage(e.target.value)}
            rows={3}
            placeholder="Type your message here — e.g. Hey! Rush starts tonight at 7pm at the chapter house. Come check us out!"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none w-full"
          />
          <p className="text-[11px] text-gray-400">{smsMessage.length} characters</p>
        </div>
        {good.length > 0
          ? good.map(s => <SubmissionCard key={s.id} s={s} {...cardProps(true)} />)
          : <p className="text-sm text-gray-400 py-4 text-center">{search ? 'No matches.' : 'No good PNMs yet — mark some from Responses above.'}</p>
        }
      </div>

      {/* ── Going to Bid ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading label="Going to Bid" count={goingToBid.length} color="bg-blue-100 text-blue-700" />
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Message <span className="font-normal text-gray-400">(pre-filled when you tap Text)</span>
          </label>
          <textarea
            value={goingToBidMessage}
            onChange={e => setGoingToBidMessage(e.target.value)}
            rows={3}
            placeholder="e.g. Hey! We'd love to extend you a bid. Keep an eye out — more details coming soon."
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none w-full"
          />
          <p className="text-[11px] text-gray-400">{goingToBidMessage.length} characters</p>
        </div>
        {goingToBid.length > 0
          ? goingToBid.map(s => <SubmissionCard key={s.id} s={s} {...cardProps(true, goingToBidMessage)} />)
          : <p className="text-sm text-gray-400 py-4 text-center">{search ? 'No matches.' : 'No PNMs marked for bidding yet.'}</p>
        }
      </div>

      {/* ── Bidded ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading label="Bidded" count={bidded.length} color="bg-purple-100 text-purple-700" />
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Message <span className="font-normal text-gray-400">(pre-filled when you tap Text)</span>
          </label>
          <textarea
            value={biddedMessage}
            onChange={e => setBiddedMessage(e.target.value)}
            rows={3}
            placeholder="e.g. Congratulations! You've received a bid from Sigma Chi Eta Upsilon. We're excited to have you."
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none w-full"
          />
          <p className="text-[11px] text-gray-400">{biddedMessage.length} characters</p>
        </div>
        {bidded.length > 0
          ? bidded.map(s => <SubmissionCard key={s.id} s={s} {...cardProps(true, biddedMessage)} />)
          : <p className="text-sm text-gray-400 py-4 text-center">{search ? 'No matches.' : 'No bidded PNMs yet.'}</p>
        }
      </div>

      {/* ── Bad PNMs ── */}
      <div className="flex flex-col gap-3">
        <SectionHeading label="Bad PNMs" count={bad.length} color="bg-red-100 text-red-600" />
        {bad.length > 0
          ? bad.map(s => <SubmissionCard key={s.id} s={s} {...cardProps(false)} />)
          : <p className="text-sm text-gray-400 py-4 text-center">{search ? 'No matches.' : 'None marked as bad yet.'}</p>
        }
      </div>

    </div>
  )
}

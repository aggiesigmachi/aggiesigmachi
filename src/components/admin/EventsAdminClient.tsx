'use client'

import { useState } from 'react'

interface RushEvent {
  id: string
  title: string
  description: string | null
  date: string | null
  end_date: string | null
  location: string | null
  is_published: boolean
}

const EMPTY_EVENT = { title: '', description: '', date: '', end_date: '', location: '', is_published: false }

export default function EventsAdminClient({ initialEvents }: { initialEvents: RushEvent[] }) {
  const [events, setEvents] = useState<RushEvent[]>(initialEvents)
  const [editing, setEditing] = useState<RushEvent | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY_EVENT)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function saveEvent(action: 'insert' | 'update', values: Partial<RushEvent>, id?: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'rush_events', action, id, values }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to save event.')
    return body.row as RushEvent
  }

  async function deleteEvent(id: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'rush_events', action: 'delete', id }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to delete event.')
  }

  function toLocalInput(utcStr: string | null): string {
    if (!utcStr) return ''
    const d = new Date(utcStr)
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }

  function formatDisplay(utcStr: string | null): string {
    if (!utcStr) return ''
    return new Date(utcStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago',
    })
  }

  function formatTimeOnly(utcStr: string | null): string {
    if (!utcStr) return ''
    return new Date(utcStr).toLocaleString('en-US', {
      hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago',
    })
  }

  function openAdd() { setForm({ ...EMPTY_EVENT }); setEditing(null); setAdding(true); setError(null) }
  function openEdit(e: RushEvent) {
    setForm({
      title: e.title,
      description: e.description ?? '',
      date: toLocalInput(e.date),
      end_date: toLocalInput(e.end_date),
      location: e.location ?? '',
      is_published: e.is_published,
    })
    setEditing(e); setAdding(false); setError(null)
  }
  function closeForm() { setAdding(false); setEditing(null); setError(null) }

  async function handleSave() {
    setSaving(true); setError(null)
    const payload = {
      title: form.title,
      description: form.description || null,
      date: form.date ? new Date(form.date).toISOString() : null,
      end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
      location: form.location || null,
      is_published: form.is_published,
    }
    try {
      if (editing) {
        const updated = await saveEvent('update', payload, editing.id)
        setEvents(prev => prev.map(e => e.id === editing.id ? updated : e))
      } else {
        const created = await saveEvent('insert', payload)
        setEvents(prev => [...prev, created])
      }
      closeForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this event?')) return
    try {
      await deleteEvent(id)
      setEvents(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to delete event.')
    }
  }

  async function togglePublish(e: RushEvent) {
    try {
      const updated = await saveEvent('update', { is_published: !e.is_published }, e.id)
      setEvents(prev => prev.map(ev => ev.id === e.id ? updated : ev))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to update event.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button onClick={openAdd} className="min-h-11 bg-[#570000] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#6e0000] transition">
          + Add Event
        </button>
      </div>

      {(adding || editing) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-medium text-gray-800">{editing ? 'Edit Event' : 'Add Event'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Event Title</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Description (optional)</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">Start Date & Time</label>
              <input type="datetime-local" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">End Date & Time (optional)</label>
              <input type="datetime-local" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">Location (optional)</label>
              <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                placeholder="Chapter House, 123 Main St"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]" />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))} />
              Publish on recruitment page
            </label>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex flex-wrap gap-3 justify-end">
            <button onClick={closeForm} className="min-h-11 text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.title}
              className="min-h-11 bg-[#570000] text-white text-sm px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {events.map(e => (
          <div key={e.id} className="bg-white border border-gray-200 rounded-xl px-4 py-4 sm:px-5 flex flex-col items-stretch gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-gray-800">{e.title}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${e.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {e.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              {e.date && (
                <p className="text-xs text-gray-500">
                  {formatDisplay(e.date)}
                  {e.end_date && ` – ${formatTimeOnly(e.end_date)}`}
                </p>
              )}
              {e.location && <p className="text-xs text-gray-400">{e.location}</p>}
              {e.description && <p className="text-sm text-gray-600 mt-1">{e.description}</p>}
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button onClick={() => togglePublish(e)} className="text-xs text-gray-500 hover:text-[#570000]">
                {e.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button onClick={() => openEdit(e)} className="text-xs text-[#570000] hover:underline">Edit</button>
              <button onClick={() => handleDelete(e.id)} className="text-xs text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
        {!events.length && (
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-8 text-center text-gray-400 text-sm">
            No events yet. Add one above.
          </div>
        )}
      </div>
    </div>
  )
}

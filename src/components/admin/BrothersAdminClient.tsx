'use client'

import { useState } from 'react'

interface Brother {
  id: string
  name: string
  role: string | null
  pledge_class: number
  major: string
  hometown: string
  image_path: string | null
}

const EMPTY_BROTHER: { name: string; role: string; pledge_class: number; major: string; hometown: string; image_path: string | null } = {
  name: '', role: '', pledge_class: new Date().getFullYear(), major: '', hometown: '', image_path: null,
}

export default function BrothersAdminClient({ initialBrothers }: { initialBrothers: Brother[] }) {
  const [brothers, setBrothers] = useState<Brother[]>(initialBrothers)
  const [editing, setEditing] = useState<Brother | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY_BROTHER)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function saveBrother(action: 'insert' | 'update', values: Partial<Brother>, id?: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'brothers', action, id, values }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to save brother.')
    return body.row as Brother
  }

  async function deleteBrother(id: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'brothers', action: 'delete', id }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to delete brother.')
  }

  function openAdd() {
    setForm({ ...EMPTY_BROTHER })
    setEditing(null)
    setAdding(true)
    setError(null)
  }

  function openEdit(b: Brother) {
    setForm({ name: b.name, role: b.role ?? '', pledge_class: b.pledge_class, major: b.major, hometown: b.hometown, image_path: b.image_path })
    setEditing(b)
    setAdding(false)
    setError(null)
  }

  function closeForm() {
    setAdding(false)
    setEditing(null)
    setError(null)
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    const payload = { ...form, role: form.role || null, image_path: form.image_path || null }

    try {
      if (editing) {
        const updated = await saveBrother('update', payload, editing.id)
        setBrothers(prev => prev.map(b => b.id === editing.id ? updated : b))
      } else {
        const created = await saveBrother('insert', payload)
        setBrothers(prev => [...prev, created])
      }
      closeForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save brother.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this brother from the roster?')) return
    try {
      await deleteBrother(id)
      setBrothers(prev => prev.filter(b => b.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to delete brother.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={openAdd}
          className="bg-[#570000] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#6e0000] transition"
        >
          + Add Brother
        </button>
      </div>

      {(adding || editing) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-medium text-gray-800">{editing ? 'Edit Brother' : 'Add Brother'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
            <FormField label="Role / Position (optional)" value={form.role ?? ''} onChange={v => setForm(f => ({ ...f, role: v }))} />
            <FormField label="Pledge Class Year" type="number" value={String(form.pledge_class)} onChange={v => setForm(f => ({ ...f, pledge_class: Number(v) }))} />
            <FormField label="Major" value={form.major} onChange={v => setForm(f => ({ ...f, major: v }))} />
            <FormField label="Hometown" value={form.hometown} onChange={v => setForm(f => ({ ...f, hometown: v }))} />
            <FormField label="Image Path (optional)" value={form.image_path ?? ''} onChange={v => setForm(f => ({ ...f, image_path: v }))} placeholder="/images/brothers/photo.jpg" />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-3 justify-end">
            <button onClick={closeForm} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Cancel</button>
            <button
              onClick={handleSave}
              disabled={saving || !form.name}
              className="bg-[#570000] text-white text-sm px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-5 py-3 text-gray-500 font-medium text-xs">Name</th>
              <th className="text-left px-5 py-3 text-gray-500 font-medium text-xs">Role</th>
              <th className="text-left px-5 py-3 text-gray-500 font-medium text-xs">Class</th>
              <th className="text-left px-5 py-3 text-gray-500 font-medium text-xs">Major</th>
              <th className="text-left px-5 py-3 text-gray-500 font-medium text-xs">Hometown</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {brothers.map(b => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-5 py-3 text-gray-800 font-medium">{b.name}</td>
                <td className="px-5 py-3 text-gray-500">{b.role ?? '—'}</td>
                <td className="px-5 py-3 text-gray-500">{b.pledge_class}</td>
                <td className="px-5 py-3 text-gray-500">{b.major}</td>
                <td className="px-5 py-3 text-gray-500">{b.hometown}</td>
                <td className="px-5 py-3 text-right">
                  <div className="flex gap-3 justify-end">
                    <button onClick={() => openEdit(b)} className="text-[#570000] text-xs hover:underline">Edit</button>
                    <button onClick={() => handleDelete(b.id)} className="text-red-500 text-xs hover:underline">Remove</button>
                  </div>
                </td>
              </tr>
            ))}
            {!brothers.length && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No brothers yet. Add one above.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FormField({ label, value, onChange, type = 'text', placeholder }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500 font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]"
      />
    </div>
  )
}

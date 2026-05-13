'use client'

import { useState, useRef } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import ImageCropModal from './ImageCropModal'

interface RushMember {
  id: string
  name: string
  position: string
  location: string
  instagram: string
  image_url: string | null
  sort_order: number
}

function RushTeamRow({ m, uploadingFor, rowPhotoRef, onEdit, onDelete, setPendingCrop }: {
  m: RushMember
  uploadingFor: string | null
  rowPhotoRef: React.RefObject<HTMLInputElement | null>
  onEdit: (m: RushMember) => void
  onDelete: (id: string) => void
  setPendingCrop: (c: { kind: 'row'; memberId: string; file: File }) => void
}) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={m} dragListener={false} dragControls={controls} className="flex flex-wrap items-center gap-4 px-4 py-3 hover:bg-gray-50 bg-white sm:px-5">
      {/* Drag handle */}
      <div
        onPointerDown={e => controls.start(e)}
        className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors select-none touch-none text-base shrink-0"
        title="Drag to reorder"
      >
        ⠿
      </div>

      {/* Photo */}
      <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
        {m.image_url
          ? <img src={m.image_url} alt={m.name} className="w-full h-full object-cover" />
          : <span className="text-gray-400 text-xs font-bold">{m.name.charAt(0)}</span>
        }
        {uploadingFor === m.id && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white text-[8px]">…</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-[10rem] grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-0.5 text-sm">
        <span className="font-medium text-gray-800 truncate">{m.name}</span>
        <span className="text-gray-500 truncate">{m.position}</span>
        <span className="text-gray-400 truncate hidden sm:block">{m.location}</span>
        <span className="text-gray-400 truncate hidden sm:block">@{m.instagram}</span>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 shrink-0 items-center">
        <button
          onClick={() => { if (rowPhotoRef.current) { rowPhotoRef.current.dataset.memberId = m.id; rowPhotoRef.current.click() } }}
          className="text-xs text-gray-500 hover:text-[#570000]"
        >
          Photo
        </button>
        <button onClick={() => onEdit(m)} className="text-xs text-[#570000] hover:underline">Edit</button>
        <button onClick={() => onDelete(m.id)} className="text-xs text-red-500 hover:underline">Remove</button>
      </div>
    </Reorder.Item>
  )
}

const EMPTY: Omit<RushMember, 'id'> = {
  name: '', position: 'Rush Chairman', location: '', instagram: '', image_url: null, sort_order: 0,
}

export default function RushTeamAdminClient({ initialMembers }: { initialMembers: RushMember[] }) {
  const [members, setMembers] = useState<RushMember[]>(initialMembers)
  const [editing, setEditing] = useState<RushMember | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null)
  const [pendingPreview, setPendingPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savingOrder, setSavingOrder] = useState(false)
  const [savedOrder, setSavedOrder] = useState(false)
  const [uploadingFor, setUploadingFor] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const formPhotoRef = useRef<HTMLInputElement>(null)
  const rowPhotoRef = useRef<HTMLInputElement>(null)

  async function saveRushMember(action: 'insert' | 'update', values: Partial<RushMember>, id?: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'rush_team', action, id, values }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to save rush team member.')
    return body.row as RushMember
  }

  async function deleteRushMember(id: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'rush_team', action: 'delete', id }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to delete rush team member.')
  }

  async function saveRushTeamOrder(rows: { id: string; sort_order: number }[]) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'rush_team', action: 'bulkOrder', rows }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to save order.')
  }

  // ── Crop modal ────────────────────────────────────────────────────────────
  type PendingCrop = { kind: 'form'; file: File } | { kind: 'row'; memberId: string; file: File }
  const [pendingCrop, setPendingCrop] = useState<PendingCrop | null>(null)

  async function handleCropApply(blob: Blob) {
    if (!pendingCrop) return
    if (pendingCrop.kind === 'form') {
      setPendingCrop(null)
      const objectUrl = URL.createObjectURL(blob)
      setPendingPreview(objectUrl)
      setPendingPhoto(new File([blob], 'headshot.png', { type: blob.type }))
    } else {
      const { memberId } = pendingCrop
      setPendingCrop(null)
      setUploadingFor(memberId)
      const url = await uploadPhoto(memberId, new File([blob], 'headshot.png', { type: blob.type }))
      if (!url) { setUploadingFor(null); return }
      try {
        const updated = await saveRushMember('update', { image_url: url }, memberId)
        setMembers(prev => prev.map(m => m.id === memberId ? updated : m))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save photo.')
      }
      setUploadingFor(null)
    }
  }

  function openAdd() {
    setForm({ ...EMPTY, sort_order: members.length })
    setPendingPhoto(null); setPendingPreview(null)
    setEditing(null); setAdding(true); setError(null)
  }
  function openEdit(m: RushMember) {
    setForm({ name: m.name, position: m.position, location: m.location, instagram: m.instagram, image_url: m.image_url, sort_order: m.sort_order })
    setPendingPhoto(null); setPendingPreview(m.image_url)
    setEditing(m); setAdding(false); setError(null)
  }
  function closeForm() { setAdding(false); setEditing(null); setPendingPhoto(null); setPendingPreview(null); setError(null) }

  function handleFormPhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPendingCrop({ kind: 'form', file })
    e.target.value = ''
  }

  async function uploadPhoto(id: string, file: File): Promise<string | null> {
    const ext = file.name.split('.').pop()
    const path = `rush-team/${id}.${ext}`
    const formData = new FormData()
    formData.append('path', path)
    formData.append('file', file)
    const res = await fetch('/api/admin/upload-media', { method: 'POST', body: formData })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) { setError(body.error ?? 'Unable to upload photo.'); return null }
    return body.publicUrl
  }

  async function handleSave() {
    setSaving(true); setError(null)
    if (editing) {
      let imageUrl = form.image_url
      if (pendingPhoto) {
        const url = await uploadPhoto(editing.id, pendingPhoto)
        if (!url) { setSaving(false); return }
        imageUrl = url
      }
      const payload = { ...form, image_url: imageUrl }
      try {
        const updated = await saveRushMember('update', payload, editing.id)
        setMembers(prev => prev.map(m => m.id === editing.id ? updated : m))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save member.')
        setSaving(false)
        return
      }
    } else {
      const tempId = crypto.randomUUID()
      let imageUrl: string | null = null
      if (pendingPhoto) {
        imageUrl = await uploadPhoto(tempId, pendingPhoto)
        if (!imageUrl) { setSaving(false); return }
      }
      try {
        const created = await saveRushMember('insert', { ...form, image_url: imageUrl })
        setMembers(prev => [...prev, created])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save member.')
        setSaving(false)
        return
      }
    }
    setSaving(false); closeForm()
  }

  async function handleSaveOrder() {
    setSavingOrder(true)
    try {
      await saveRushTeamOrder(members.map((m, i) => ({ id: m.id, sort_order: i })))
      setSavedOrder(true)
      setTimeout(() => setSavedOrder(false), 2000)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to save order.')
    } finally {
      setSavingOrder(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this member?')) return
    try {
      await deleteRushMember(id)
      setMembers(prev => prev.filter(m => m.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to delete member.')
    }
  }

  async function handleRowPhotoUpload(memberId: string, file: File) {
    setUploadingFor(memberId)
    const url = await uploadPhoto(memberId, file)
    if (!url) { setUploadingFor(null); return }
    try {
      const updated = await saveRushMember('update', { image_url: url }, memberId)
      setMembers(prev => prev.map(m => m.id === memberId ? updated : m))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save photo.')
    }
    setUploadingFor(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button onClick={openAdd} className="bg-[#570000] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#6e0000] transition">
          + Add Member
        </button>
      </div>

      {(adding || editing) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-medium text-gray-800">{editing ? 'Edit Member' : 'Add Member'}</h2>

          {/* Photo picker inside the form */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => formPhotoRef.current?.click()}
              className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-[#570000] transition shrink-0"
            >
              {pendingPreview
                ? <img src={pendingPreview} alt="Preview" className="w-full h-full object-cover" />
                : <span className="text-gray-400 text-xs text-center leading-tight px-1">Add photo</span>
              }
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => formPhotoRef.current?.click()} className="text-sm text-[#570000] hover:underline text-left">
                {pendingPreview ? 'Change photo' : 'Upload headshot'}
              </button>
              <p className="text-xs text-gray-400">Click the circle or button to select</p>
            </div>
            <input ref={formPhotoRef} type="file" accept="image/*" className="hidden" onChange={handleFormPhotoSelect} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Full Name' },
              { key: 'position', label: 'Position' },
              { key: 'location', label: 'Location (City, State)' },
              { key: 'instagram', label: 'Instagram Handle (no @)' },
            ].map(({ key, label }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">{label}</label>
                <input
                  value={(form as Record<string, unknown>)[key] as string ?? ''}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]"
                />
              </div>
            ))}
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-3 justify-end">
            <button onClick={closeForm} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.name}
              className="bg-[#570000] text-white text-sm px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition">
              {saving ? 'Uploading & saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}

      <input ref={rowPhotoRef} type="file" accept="image/*" className="hidden"
        onChange={e => {
          const file = e.target.files?.[0]
          const id = rowPhotoRef.current?.dataset.memberId
          if (file && id) setPendingCrop({ kind: 'row', memberId: id, file })
          e.target.value = ''
        }}
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {members.length === 0 ? (
          <p className="px-5 py-8 text-center text-gray-400">No members yet. Add one above.</p>
        ) : (
          <>
            <Reorder.Group axis="y" values={members} onReorder={setMembers} className="divide-y divide-gray-100">
              {members.map(m => (
                <RushTeamRow
                  key={m.id}
                  m={m}
                  uploadingFor={uploadingFor}
                  rowPhotoRef={rowPhotoRef}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  setPendingCrop={setPendingCrop}
                />
              ))}
            </Reorder.Group>
            <div className="flex justify-end px-5 py-3 border-t border-gray-100">
              <button
                onClick={handleSaveOrder}
                disabled={savingOrder}
                className="text-sm bg-[#570000] text-white px-4 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
              >
                {savingOrder ? 'Saving…' : savedOrder ? '✓ Order Saved' : 'Save Order'}
              </button>
            </div>
          </>
        )}
      </div>

      {pendingCrop && (
        <ImageCropModal
          file={pendingCrop.file}
          aspectRatio={1}
          circularCrop={true}
          onApply={handleCropApply}
          onCancel={() => setPendingCrop(null)}
        />
      )}
    </div>
  )
}

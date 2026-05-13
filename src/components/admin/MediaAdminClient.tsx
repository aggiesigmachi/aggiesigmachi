'use client'

import { useState, useRef } from 'react'
import ImageCropModal from './ImageCropModal'

interface MediaSlot {
  id: string
  label: string
  defaultSrc: string
  currentSrc: string
  type?: 'image' | 'video'
  circularCrop?: boolean  // shows 1:1 circle crop modal before upload
}

interface ImageSection {
  page: string
  description: string
  slots: MediaSlot[]
}

export default function MediaAdminClient({ sections }: { sections: ImageSection[] }) {
  const [srcs, setSrcs] = useState<Record<string, string>>(
    Object.fromEntries(sections.flatMap(s => s.slots.map(sl => [sl.id, sl.currentSrc])))
  )
  const [uploading, setUploading] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState<string | null>(null)

  // Crop modal state
  const [pendingCrop, setPendingCrop] = useState<{ file: File; slot: MediaSlot } | null>(null)

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  async function uploadMedia(path: string, file: File) {
    const formData = new FormData()
    formData.append('path', path)
    formData.append('file', file)
    const res = await fetch('/api/admin/upload-media', { method: 'POST', body: formData })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to upload media.')
    return body.publicUrl as string
  }

  async function handleUpload(slot: MediaSlot, file: File) {
    setUploading(slot.id)
    const ext = file.name.split('.').pop()
    const path = `${slot.id}.${ext}`

    let publicUrl = ''
    try {
      publicUrl = await uploadMedia(path, file)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to upload media.')
      setUploading(null)
      return
    }

    const res = await fetch('/api/admin/content-block', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: slot.id, value: publicUrl }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert(data.error ?? 'Unable to save media.')
      setUploading(null)
      return
    }

    setSrcs(prev => ({ ...prev, [slot.id]: publicUrl }))
    setUploading(null)
    setJustSaved(slot.id)
    setTimeout(() => setJustSaved(null), 2500)
  }

  function handleFileSelect(slot: MediaSlot, file: File) {
    if (slot.circularCrop) {
      setPendingCrop({ file, slot })
    } else {
      handleUpload(slot, file)
    }
  }

  async function handleCropApply(blob: Blob) {
    if (!pendingCrop) return
    const { slot } = pendingCrop
    setPendingCrop(null)
    const croppedFile = new File([blob], 'image.png', { type: 'image/png' })
    await handleUpload(slot, croppedFile)
  }

  return (
    <div className="flex flex-col gap-10">
      {sections.map(section => (
        <div key={section.page} className="flex flex-col gap-4">

          {/* Section header */}
          <div className="border-b border-gray-200 pb-3">
            <h2 className="text-base font-semibold text-gray-800">{section.page}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{section.description}</p>
          </div>

          {/* Media grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.slots.map(slot => {
              const currentSrc = srcs[slot.id]
              const isUploading = uploading === slot.id
              const isSaved     = justSaved === slot.id
              const isVideo     = slot.type === 'video'

              return (
                <div key={slot.id} className="bg-white border border-gray-200 rounded-xl flex flex-col">

                  {/* Preview */}
                  <div className={`relative bg-gray-900 overflow-hidden rounded-t-xl ${slot.circularCrop ? 'aspect-square' : 'aspect-video'}`}>
                    {isVideo ? (
                      <video src={currentSrc || slot.defaultSrc} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                    ) : slot.circularCrop ? (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <img
                          src={currentSrc || slot.defaultSrc}
                          alt={slot.label}
                          className="w-3/4 h-3/4 object-cover rounded-full border-4 border-white shadow"
                          onError={e => { const img = e.target as HTMLImageElement; if (img.src !== slot.defaultSrc) img.src = slot.defaultSrc }}
                        />
                      </div>
                    ) : (
                      <img
                        src={currentSrc}
                        alt={slot.label}
                        width={640}
                        height={360}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onError={e => { const img = e.target as HTMLImageElement; if (img.src !== slot.defaultSrc) img.src = slot.defaultSrc }}
                      />
                    )}

                    {isUploading && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2">
                        <span className="text-white text-sm font-medium">Uploading…</span>
                        <span className="text-white/60 text-xs">Large files may take a moment</span>
                      </div>
                    )}
                    {isSaved && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white text-sm font-medium">✓ Updated</span>
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <p className="text-sm font-medium text-gray-700 leading-snug truncate">{slot.label}</p>
                      {isVideo && <p className="text-[10px] text-gray-400">MP4 recommended</p>}
                      {slot.circularCrop && <p className="text-[10px] text-gray-400">1:1 circle crop</p>}
                    </div>
                    <input
                      ref={el => { inputRefs.current[slot.id] = el }}
                      type="file"
                      accept={isVideo ? 'video/mp4,video/webm,video/*' : 'image/*'}
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) handleFileSelect(slot, file)
                        e.target.value = ''
                      }}
                    />
                    <button
                      onClick={() => inputRefs.current[slot.id]?.click()}
                      disabled={isUploading}
                      className="shrink-0 text-xs bg-[#570000] text-white px-3 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
                    >
                      {isVideo ? 'Upload' : 'Replace'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Crop modal */}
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

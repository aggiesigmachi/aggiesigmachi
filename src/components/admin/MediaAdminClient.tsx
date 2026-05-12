'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

interface MediaSlot {
  id: string
  label: string
  defaultSrc: string
  currentSrc: string
  type?: 'image' | 'video'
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
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})
  const supabase = createClient()

  async function handleUpload(slotId: string, defaultSrc: string, file: File) {
    setUploading(slotId)
    const ext = file.name.split('.').pop()
    const path = `${slotId}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('site-media')
      .upload(path, file, { upsert: true })

    if (uploadError) { alert(uploadError.message); setUploading(null); return }

    const { data } = supabase.storage.from('site-media').getPublicUrl(path)
    const publicUrl = data.publicUrl

    const { error: dbError } = await supabase
      .from('content_blocks')
      .upsert({ id: slotId, value: publicUrl, updated_at: new Date().toISOString() })

    if (dbError) { alert(dbError.message); setUploading(null); return }

    setSrcs(prev => ({ ...prev, [slotId]: publicUrl }))
    setUploading(null)
    setJustSaved(slotId)
    setTimeout(() => setJustSaved(null), 2500)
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
                  <div className="relative aspect-video bg-gray-900 overflow-hidden rounded-t-xl">
                    {isVideo ? (
                      <video
                        src={currentSrc || slot.defaultSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={currentSrc}
                        alt={slot.label}
                        width={640}
                        height={360}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onError={e => {
                          const img = e.target as HTMLImageElement
                          if (img.src !== slot.defaultSrc) img.src = slot.defaultSrc
                        }}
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
                    </div>
                    <input
                      ref={el => { inputRefs.current[slot.id] = el }}
                      type="file"
                      accept={isVideo ? 'video/mp4,video/webm,video/*' : 'image/*'}
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) handleUpload(slot.id, slot.defaultSrc, file)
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
    </div>
  )
}

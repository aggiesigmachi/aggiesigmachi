'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop, convertToPixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'

interface Props {
  file: File
  aspectRatio?: number      // undefined = free; 1 = square; 16/9 etc.
  circularCrop?: boolean    // shows circle overlay in modal (visual only — canvas output is always rectangular)
  onApply: (blob: Blob) => void
  onCancel: () => void
}

function centerAspectCrop(w: number, h: number, aspect: number): Crop {
  return centerCrop(
    makeAspectCrop({ unit: '%', width: 90 }, aspect, w, h),
    w, h,
  )
}

export default function ImageCropModal({ file, aspectRatio, circularCrop = false, onApply, onCancel }: Props) {
  const [src,   setSrc]   = useState('')
  const [crop,  setCrop]  = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
  const [applying, setApplying] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // Load file → object URL
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
    let initialCrop: Crop
    if (aspectRatio) {
      initialCrop = centerAspectCrop(w, h, aspectRatio)
    } else {
      initialCrop = { unit: '%', x: 5, y: 5, width: 90, height: 90 }
    }
    setCrop(initialCrop)
    setCompletedCrop(convertToPixelCrop(initialCrop, w, h))
  }, [aspectRatio])

  async function handleApply() {
    if (!completedCrop || !imgRef.current) return
    setApplying(true)

    const img    = imgRef.current
    const scaleX = img.naturalWidth  / img.width
    const scaleY = img.naturalHeight / img.height

    // Output canvas at full original resolution for lossless quality
    const outW = Math.round(completedCrop.width  * scaleX)
    const outH = Math.round(completedCrop.height * scaleY)

    const canvas = document.createElement('canvas')
    canvas.width  = outW
    canvas.height = outH
    const ctx = canvas.getContext('2d')!

    ctx.imageSmoothingEnabled  = true
    ctx.imageSmoothingQuality  = 'high'

    ctx.drawImage(
      img,
      Math.round(completedCrop.x * scaleX),
      Math.round(completedCrop.y * scaleY),
      outW,
      outH,
      0, 0,
      outW,
      outH,
    )

    // PNG = lossless, no quality argument needed
    canvas.toBlob(blob => {
      setApplying(false)
      if (blob) onApply(blob)
    }, 'image/png')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col gap-0 w-full max-w-xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-800">Crop Image</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {circularCrop ? '1:1 circle crop — drag to reposition or resize' : aspectRatio === 1 ? '1:1 square crop — drag to reposition or resize' : aspectRatio ? 'Fixed ratio — drag to reposition or resize' : 'Drag handles to resize freely'}
            </p>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition text-2xl leading-none">×</button>
        </div>

        {/* Crop area */}
        <div className="bg-gray-950 flex items-center justify-center min-h-[280px] max-h-[420px] overflow-hidden">
          {src && (
            <ReactCrop
              crop={crop}
              onChange={(_, pct) => setCrop(pct)}
              onComplete={c => setCompletedCrop(c)}
              aspect={aspectRatio}
              circularCrop={circularCrop}
              keepSelection
              className="max-h-[420px]"
            >
              <img
                ref={imgRef}
                src={src}
                alt="Crop preview"
                onLoad={onImageLoad}
                style={{ maxHeight: '420px', maxWidth: '100%', display: 'block' }}
              />
            </ReactCrop>
          )}
        </div>

        {/* Instructions */}
        <p className="text-[11px] text-gray-400 text-center px-6 pt-3">
          Drag the handles to adjust · Drag inside to reposition
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 mt-1">
          <button onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 transition">
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!completedCrop || applying}
            className="text-sm bg-[#570000] text-white px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
          >
            {applying ? 'Applying…' : 'Apply Crop'}
          </button>
        </div>
      </div>
    </div>
  )
}

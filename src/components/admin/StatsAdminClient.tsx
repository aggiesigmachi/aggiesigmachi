'use client'

import { useState } from 'react'
import { Reorder, useDragControls } from 'framer-motion'

interface ChapterField {
  id: string
  label: string
  defaultValue: string
  decimals: number
}

interface CampusStat {
  value: number
  label: string
  _key: string
}

function CampusStatRow({ stat, i, onUpdateValue, onUpdateLabel, onRemove }: {
  stat: CampusStat
  i: number
  onUpdateValue: (i: number, v: number) => void
  onUpdateLabel: (i: number, l: string) => void
  onRemove: (i: number) => void
}) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={stat} dragListener={false} dragControls={controls} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
      <div
        onPointerDown={e => controls.start(e)}
        className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors select-none px-1 touch-none text-base"
        title="Drag to reorder"
      >
        ⠿
      </div>
      <input
        type="number"
        min={0}
        value={stat.value}
        onChange={e => onUpdateValue(i, Number(e.target.value))}
        className="min-h-11 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] w-20 shrink-0"
        placeholder="0"
      />
      <input
        type="text"
        value={stat.label}
        onChange={e => onUpdateLabel(i, e.target.value)}
        className="min-h-11 min-w-0 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] flex-1"
        placeholder="Organization name"
      />
      <button
        onClick={() => onRemove(i)}
        className="text-gray-400 hover:text-red-500 transition text-lg leading-none shrink-0"
        title="Remove"
      >
        ×
      </button>
    </Reorder.Item>
  )
}

export default function StatsAdminClient({
  chapterFields,
  initialContent,
  initialCampusStats,
}: {
  chapterFields: ChapterField[]
  initialContent: Record<string, string>
  initialCampusStats: { value: number; label: string }[]
}) {
  const [content, setContent] = useState<Record<string, string>>(initialContent)
  const [saving, setSaving] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  const [campusStats, setCampusStats] = useState<CampusStat[]>(
    initialCampusStats.map((s, i) => ({ ...s, _key: `cs-${i}-${Date.now()}` }))
  )
  const [campusSaving, setCampusSaving] = useState(false)
  const [campusSaved,  setCampusSaved]  = useState(false)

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

  async function handleSaveStat(id: string) {
    setSaving(id)
    try {
      await saveContentBlock(id, content[id] ?? '')
      setSaved(id)
      setTimeout(() => setSaved(null), 2000)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save content.')
    } finally {
      setSaving(null)
    }
  }

  async function handleSaveCampus() {
    setCampusSaving(true)
    // Strip _key before saving
    const toSave = campusStats.map(({ value, label }) => ({ value, label }))
    try {
      await saveContentBlock('campus_stats', JSON.stringify(toSave))
      setCampusSaved(true)
      setTimeout(() => setCampusSaved(false), 2000)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save content.')
    } finally {
      setCampusSaving(false)
    }
  }

  function addCampusRow() {
    setCampusStats(s => [...s, { value: 0, label: '', _key: `cs-new-${Date.now()}` }])
  }

  function removeCampusRow(index: number) {
    setCampusStats(s => s.filter((_, i) => i !== index))
  }

  function updateCampusValue(index: number, value: number) {
    setCampusStats(s => s.map((item, i) => i === index ? { ...item, value } : item))
  }

  function updateCampusLabel(index: number, label: string) {
    setCampusStats(s => s.map((item, i) => i === index ? { ...item, label } : item))
  }

  return (
    <div className="flex flex-col gap-8">

      {/* Chapter Statistics */}
      <div className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Chapter Statistics</h2>
        {chapterFields.map(field => (
          <div key={field.id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {field.label}
            </label>
            <input
              type="number"
              step={field.decimals > 0 ? Math.pow(10, -field.decimals).toFixed(field.decimals) : '1'}
              value={content[field.id] ?? field.defaultValue}
              onChange={e => setContent(c => ({ ...c, [field.id]: e.target.value }))}
              placeholder={field.defaultValue}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] w-full"
            />
            <div className="flex justify-end">
              <button
                onClick={() => handleSaveStat(field.id)}
                disabled={saving === field.id}
                className="text-sm bg-[#570000] text-white px-4 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
              >
                {saving === field.id ? 'Saving…' : saved === field.id ? '✓ Saved' : 'Save'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Campus Involvement */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Campus Involvement</h2>
          <button onClick={addCampusRow} className="min-h-11 text-xs text-[#570000] font-semibold hover:underline">
            + Add Organization
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 flex flex-col gap-3">
          {campusStats.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No organizations yet. Add one above.</p>
          )}

          <Reorder.Group axis="y" values={campusStats} onReorder={setCampusStats} className="flex flex-col gap-3">
            {campusStats.map((stat, i) => (
              <CampusStatRow
                key={stat._key}
                stat={stat}
                i={i}
                onUpdateValue={updateCampusValue}
                onUpdateLabel={updateCampusLabel}
                onRemove={removeCampusRow}
              />
            ))}
          </Reorder.Group>

          <div className="flex justify-end pt-2 border-t border-gray-100">
            <button
              onClick={handleSaveCampus}
              disabled={campusSaving}
              className="text-sm bg-[#570000] text-white px-4 py-1.5 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
            >
              {campusSaving ? 'Saving…' : campusSaved ? '✓ Saved' : 'Save Campus Involvement'}
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}

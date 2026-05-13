'use client'

import { useState, useCallback, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import type { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import ImageCropModal from './ImageCropModal'

interface NewsArticle {
  id: string
  title: string
  slug: string
  excerpt: string | null
  body: string | null
  image_url: string | null
  published_date: string | null
  is_published: boolean
  created_at: string
}

type NewsArticleInput = Partial<NewsArticle> & { updated_at?: string }

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  published_date: '',
  is_published: false,
}

function toSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function TiptapToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null

  const btn = (active: boolean, onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      className={[
        'px-2 py-1 text-xs rounded border transition-colors',
        active
          ? 'bg-[#570000] text-white border-[#570000]'
          : 'bg-white text-gray-600 border-gray-200 hover:border-[#570000] hover:text-[#570000]',
      ].join(' ')}
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-wrap gap-1 p-2 border border-b-0 border-gray-200 rounded-t-lg bg-gray-50">
      {btn(editor.isActive('bold'),      () => editor.chain().focus().toggleBold().run(),      'B')}
      {btn(editor.isActive('italic'),    () => editor.chain().focus().toggleItalic().run(),    'I')}
      {btn(editor.isActive('heading', { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), 'H2')}
      {btn(editor.isActive('heading', { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), 'H3')}
      {btn(editor.isActive('bulletList'),  () => editor.chain().focus().toggleBulletList().run(),  '• List')}
      {btn(editor.isActive('orderedList'), () => editor.chain().focus().toggleOrderedList().run(), '1. List')}
      {btn(editor.isActive('blockquote'), () => editor.chain().focus().toggleBlockquote().run(), '" Quote')}
      <button
        type="button"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        className="px-2 py-1 text-xs rounded border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 transition-colors"
      >
        Clear
      </button>
    </div>
  )
}

function ArticleEditor({
  initialContent,
  onChange,
}: {
  initialContent: string
  onChange: (html: string) => void
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[220px] px-3 py-3 text-sm text-gray-800 leading-relaxed',
      },
    },
  })

  return (
    <div>
      <TiptapToolbar editor={editor} />
      <div className="border border-gray-200 rounded-b-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#570000]/20 focus-within:border-[#570000]">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

export default function NewsAdminClient({ initialArticles }: { initialArticles: NewsArticle[] }) {
  const [articles, setArticles]       = useState<NewsArticle[]>(initialArticles)
  const [editing, setEditing]         = useState<NewsArticle | null>(null)
  const [adding, setAdding]           = useState(false)
  const [form, setForm]               = useState(EMPTY_FORM)
  const [body, setBody]               = useState('')
  const [imageUrl, setImageUrl]       = useState<string | null>(null)
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null)
  const [pendingPreview, setPendingPreview] = useState<string | null>(null)
  const [pendingCrop, setPendingCrop] = useState<File | null>(null)
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState<string | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const photoRef = useRef<HTMLInputElement>(null)

  async function saveArticle(action: 'insert' | 'update', values: NewsArticleInput, id?: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'news_articles', action, id, values }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to save article.')
    return body.row as NewsArticle
  }

  async function deleteArticle(id: string) {
    const res = await fetch('/api/admin/table-row', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'news_articles', action: 'delete', id }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error ?? 'Unable to delete article.')
  }

  function openAdd() {
    setForm({ ...EMPTY_FORM })
    setBody('')
    setImageUrl(null)
    setPendingPhoto(null)
    setPendingPreview(null)
    setSlugTouched(false)
    setEditing(null)
    setAdding(true)
    setError(null)
  }

  function openEdit(a: NewsArticle) {
    setForm({
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt ?? '',
      published_date: a.published_date ?? '',
      is_published: a.is_published,
    })
    setBody(a.body ?? '')
    setImageUrl(a.image_url)
    setPendingPhoto(null)
    setPendingPreview(a.image_url)
    setSlugTouched(true)
    setEditing(a)
    setAdding(false)
    setError(null)
  }

  function closeForm() {
    setAdding(false)
    setEditing(null)
    setPendingPhoto(null)
    setPendingPreview(null)
    setError(null)
  }

  const handleTitleChange = useCallback((title: string) => {
    setForm(f => ({
      ...f,
      title,
      slug: slugTouched ? f.slug : toSlug(title),
    }))
  }, [slugTouched])

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPendingCrop(file)
    e.target.value = ''
  }

  function handleCropApply(blob: Blob) {
    setPendingCrop(null)
    const file = new File([blob], 'cover.png', { type: 'image/png' })
    setPendingPhoto(file)
    setPendingPreview(URL.createObjectURL(blob))
  }

  async function uploadImage(id: string, file: File): Promise<string | null> {
    const path = `news/${id}.png`
    const formData = new FormData()
    formData.append('path', path)
    formData.append('file', file)
    const res = await fetch('/api/admin/upload-media', { method: 'POST', body: formData })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) { setError(body.error ?? 'Unable to upload image.'); return null }
    return body.publicUrl
  }

  async function handleSave() {
    if (!form.title || !form.slug) { setError('Title and slug are required.'); return }
    setSaving(true)
    setError(null)

    let finalImageUrl = imageUrl

    if (editing) {
      if (pendingPhoto) {
        const url = await uploadImage(editing.id, pendingPhoto)
        if (!url) { setSaving(false); return }
        finalImageUrl = url
      }
      const payload = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt || null,
        body: body || null,
        image_url: finalImageUrl,
        published_date: form.published_date || null,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      }
      try {
        const updated = await saveArticle('update', payload, editing.id)
        setArticles(prev => prev.map(a => a.id === editing.id ? updated : a))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save article.')
        setSaving(false)
        return
      }
    } else {
      const tempId = crypto.randomUUID()
      if (pendingPhoto) {
        const url = await uploadImage(tempId, pendingPhoto)
        if (!url) { setSaving(false); return }
        finalImageUrl = url
      }
      const payload = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt || null,
        body: body || null,
        image_url: finalImageUrl,
        published_date: form.published_date || null,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      }
      try {
        const created = await saveArticle('insert', payload)
        setArticles(prev => [created, ...prev])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to save article.')
        setSaving(false)
        return
      }
    }

    setSaving(false)
    closeForm()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this article? This cannot be undone.')) return
    try {
      await deleteArticle(id)
      setArticles(prev => prev.filter(a => a.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to delete article.')
    }
  }

  async function togglePublish(a: NewsArticle) {
    try {
      const updated = await saveArticle('update', { is_published: !a.is_published, updated_at: new Date().toISOString() }, a.id)
      setArticles(prev => prev.map(art => art.id === a.id ? updated : art))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to update article.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={openAdd}
          className="bg-[#570000] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#6e0000] transition"
        >
          + Add Article
        </button>
      </div>

      {(adding || editing) && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-5">
          <h2 className="font-medium text-gray-800">{editing ? 'Edit Article' : 'New Article'}</h2>

          {/* Cover image picker */}
          <div className="flex items-start gap-5">
            <div
              onClick={() => photoRef.current?.click()}
              className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-[#570000] transition shrink-0"
            >
              {pendingPreview
                ? <img src={pendingPreview} alt="Cover preview" className="w-full h-full object-cover" />
                : <span className="text-gray-400 text-[10px] text-center leading-tight px-2">Cover image</span>
              }
            </div>
            <div className="flex flex-col gap-1 pt-1">
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="text-sm text-[#570000] hover:underline text-left"
              >
                {pendingPreview ? 'Change cover image' : 'Upload cover image'}
              </button>
              <p className="text-xs text-gray-400">1:1 square — will appear on the news listing card</p>
              {pendingPreview && (
                <button
                  type="button"
                  onClick={() => { setImageUrl(null); setPendingPhoto(null); setPendingPreview(null) }}
                  className="text-xs text-red-400 hover:text-red-600 text-left transition-colors"
                >
                  Remove image
                </button>
              )}
            </div>
            <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Title</label>
              <input
                value={form.title}
                onChange={e => handleTitleChange(e.target.value)}
                placeholder="Article headline"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]"
              />
            </div>

            {/* Slug */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">
                Slug <span className="font-normal text-gray-400">(URL: /news/your-slug)</span>
              </label>
              <input
                value={form.slug}
                onChange={e => { setSlugTouched(true); setForm(f => ({ ...f, slug: toSlug(e.target.value) })) }}
                placeholder="article-url-slug"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] font-mono"
              />
            </div>

            {/* Date */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">Published Date</label>
              <input
                type="date"
                value={form.published_date}
                onChange={e => setForm(f => ({ ...f, published_date: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]"
              />
            </div>

            {/* Publish toggle */}
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                Publish on news page
              </label>
            </div>

            {/* Excerpt */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">
                Excerpt <span className="font-normal text-gray-400">(short teaser shown on the news listing)</span>
              </label>
              <textarea
                value={form.excerpt}
                onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                rows={2}
                placeholder="A brief summary of the article…"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] resize-none"
              />
            </div>

            {/* Body */}
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Article Body</label>
              <ArticleEditor
                key={editing?.id ?? 'new'}
                initialContent={body}
                onChange={setBody}
              />
            </div>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <div className="flex flex-wrap gap-3 justify-end">
            <button onClick={closeForm} className="min-h-11 text-sm text-gray-500 hover:text-gray-700 px-4 py-2">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.title || !form.slug}
              className="min-h-11 bg-[#570000] text-white text-sm px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
            >
              {saving ? 'Saving…' : 'Save Article'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {articles.map(a => (
          <div key={a.id} className="bg-white border border-gray-200 rounded-xl px-4 py-4 sm:px-5 flex flex-wrap items-start gap-4">
            {/* Thumbnail */}
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
              {a.image_url
                ? <img src={a.image_url} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No img</div>
              }
            </div>
            <div className="flex flex-col gap-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="min-w-0 break-words font-medium text-gray-800">{a.title}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${a.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {a.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              {a.published_date && (
                <p className="text-xs text-gray-500">{formatDate(a.published_date)}</p>
              )}
              <p className="break-all text-xs text-gray-400 font-mono">/news/{a.slug}</p>
              {a.excerpt && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-1">{a.excerpt}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 shrink-0 items-start pt-0.5">
              <button onClick={() => togglePublish(a)} className="text-xs text-gray-500 hover:text-[#570000] transition-colors">
                {a.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button onClick={() => openEdit(a)} className="text-xs text-[#570000] hover:underline">
                Edit
              </button>
              <button onClick={() => handleDelete(a.id)} className="text-xs text-red-500 hover:underline">
                Delete
              </button>
            </div>
          </div>
        ))}
        {!articles.length && (
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-10 text-center text-gray-400 text-sm">
            No articles yet. Add one above.
          </div>
        )}
      </div>

      {pendingCrop && (
        <ImageCropModal
          file={pendingCrop}
          aspectRatio={1}
          circularCrop={false}
          onApply={handleCropApply}
          onCancel={() => setPendingCrop(null)}
        />
      )}
    </div>
  )
}

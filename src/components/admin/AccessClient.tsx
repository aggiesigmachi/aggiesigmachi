'use client'

import { useState } from 'react'

const ROLE_OPTIONS = [
  { value: 'exec',       label: 'Exec Board (full access)' },
  { value: 'pr',         label: 'PR (Stats, Content, Media, News)' },
  { value: 'rush_chair', label: 'Rush (Rush Team, Recruitment)' },
]

const ROLE_LABELS: Record<string, string> = {
  owner: 'Owner', admin: 'Admin', exec: 'Exec Board', pr: 'PR', rush_chair: 'Rush Chair',
}

const ROLE_COLORS: Record<string, string> = {
  owner:      'bg-[#570000] text-white',
  admin:      'bg-gray-800 text-white',
  exec:       'bg-green-100 text-green-800',
  pr:         'bg-blue-100 text-blue-800',
  rush_chair: 'bg-amber-100 text-amber-800',
}

interface AdminUser  { id: string;  email: string; role: string; pending: false }
interface PendingInvite { id: null; email: string; role: string; pending: true }
type Entry = AdminUser | PendingInvite

export default function AccessClient({
  initialUsers,
  initialInvites,
  ownerEmails,
}: {
  initialUsers:   AdminUser[]
  initialInvites: PendingInvite[]
  ownerEmails: string[]
}) {
  const [users,   setUsers]   = useState<AdminUser[]>(initialUsers)
  const [invites, setInvites] = useState<PendingInvite[]>(initialInvites)
  const [addEmail, setAddEmail] = useState('')
  const [addRole,  setAddRole]  = useState('exec')
  const [adding,   setAdding]   = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setAdding(true)
    setAddError(null)

    const res  = await fetch('/api/admin/user-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: addEmail.trim(), role: addRole }),
    })
    const data = await res.json()

    if (!res.ok) { setAddError(data.error); setAdding(false); return }

    if (data.pending) {
      // Added as pending invite
      setInvites(prev => {
        const without = prev.filter(i => i.email !== data.email)
        return [...without, { id: null, email: data.email, role: data.role, pending: true }]
      })
    } else {
      // Active user — add or update
      setUsers(prev => {
        const without = prev.filter(u => u.id !== data.id)
        return [...without, { id: data.id, email: data.email, role: data.role, pending: false }]
      })
      // Remove from invites if it was pending
      setInvites(prev => prev.filter(i => i.email.toLowerCase() !== data.email.toLowerCase()))
    }

    setAddEmail('')
    setAdding(false)
  }

  async function handleRoleChange(entry: Entry, newRole: string) {
    setUpdating(entry.email)
    const res = await fetch('/api/admin/user-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: entry.email, role: newRole }),
    })
    if (res.ok) {
      if (entry.pending) {
        setInvites(prev => prev.map(i => i.email === entry.email ? { ...i, role: newRole } : i))
      } else {
        setUsers(prev => prev.map(u => u.id === entry.id ? { ...u, role: newRole } : u))
      }
    } else {
      const { error } = await res.json(); alert(error)
    }
    setUpdating(null)
  }

  async function handleRemove(entry: Entry) {
    const label = entry.pending ? `Cancel invite for ${entry.email}?` : `Remove access for ${entry.email}?`
    if (!confirm(label)) return
    setRemoving(entry.email)
    const res = await fetch('/api/admin/user-access', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: entry.id, email: entry.email, pending: entry.pending }),
    })
    if (res.ok) {
      if (entry.pending) {
        setInvites(prev => prev.filter(i => i.email !== entry.email))
      } else {
        setUsers(prev => prev.filter(u => u.id !== entry.id))
      }
    } else {
      const { error } = await res.json(); alert(error)
    }
    setRemoving(null)
  }

  const isOwner = (e: Entry) => ownerEmails.some(o => o.toLowerCase() === e.email.toLowerCase())

  function renderRow(entry: Entry) {
    const busy = removing === entry.email || updating === entry.email
    return (
      <div key={entry.email} className="px-4 py-4 sm:px-6 flex items-start gap-4 flex-wrap">
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="min-w-0 break-words text-sm font-medium text-gray-800">{entry.email}</span>
            {isOwner(entry) && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#570000] text-white shrink-0">Owner</span>
            )}
            {entry.pending && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 shrink-0">Pending</span>
            )}
          </div>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full w-fit ${ROLE_COLORS[entry.role] ?? 'bg-gray-100 text-gray-600'}`}>
            {ROLE_LABELS[entry.role] ?? entry.role}
          </span>
        </div>

        {!isOwner(entry) && (
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:shrink-0">
            <select
              value={entry.role}
              disabled={busy}
              onChange={e => handleRoleChange(entry, e.target.value)}
              className="min-h-11 min-w-0 flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] bg-white disabled:opacity-50 sm:flex-none"
            >
              {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              onClick={() => handleRemove(entry)}
              disabled={busy}
              className="min-h-11 px-2 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50"
            >
              {removing === entry.email ? 'Removing…' : entry.pending ? 'Cancel' : 'Remove'}
            </button>
          </div>
        )}
      </div>
    )
  }

  const allEntries: Entry[] = [...users, ...invites]

  return (
    <div className="flex flex-col gap-6">

      {/* Add user form */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 flex flex-col gap-4">
        <h2 className="font-medium text-gray-800">Add User</h2>
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                value={addEmail}
                onChange={e => setAddEmail(e.target.value)}
                placeholder="brother@tamu.edu"
                required
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</label>
              <select
                value={addRole}
                onChange={e => setAddRole(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#570000]/20 focus:border-[#570000] bg-white"
              >
                {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          {addError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">{addError}</p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={adding || !addEmail}
              className="min-h-11 bg-[#570000] text-white text-sm px-5 py-2 rounded-lg hover:bg-[#6e0000] disabled:opacity-50 transition"
            >
              {adding ? 'Adding…' : 'Add User'}
            </button>
          </div>
        </form>
      </div>

      {/* Users list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-800 text-sm">
            {users.length} active · {invites.length} pending
          </h2>
        </div>
        <div className="divide-y divide-gray-100">
          {allEntries.length === 0 && (
            <p className="px-6 py-8 text-sm text-gray-400 text-center">No users yet.</p>
          )}
          {allEntries.map(renderRow)}
        </div>
      </div>

      {invites.length > 0 && (
        <p className="text-xs text-gray-400">
          Pending users will gain access automatically the first time they sign in with Google using that email address.
        </p>
      )}
    </div>
  )
}

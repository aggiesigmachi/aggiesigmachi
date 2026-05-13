import AdminSidebar from '@/components/admin/AdminSidebar'
import { requireAdmin } from '@/lib/security/admin-server'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireAdmin()

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <AdminSidebar role={role} userEmail={user.email ?? ''} />
      <main className="w-full min-w-0 overflow-x-hidden px-4 py-5 sm:px-6 md:flex-1 md:p-8">
        {children}
      </main>
    </div>
  )
}

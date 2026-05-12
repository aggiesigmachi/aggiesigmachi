import AdminSidebar from '@/components/admin/AdminSidebar'
import { requireAdmin } from '@/lib/security/admin-server'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireAdmin()

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar role={role} userEmail={user.email ?? ''} />
      <main className="flex-1 min-w-0 p-6 md:p-8">
        {children}
      </main>
    </div>
  )
}

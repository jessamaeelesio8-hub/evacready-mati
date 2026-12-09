import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { supabase } from '../../services/supabase'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { formatDateTime, formatLabel } from '../../utils/constants'
import type { Profile } from '../../types'

export default function UsersPage() {
  const { data: users, loading, error, refetch } = useData<Profile[]>(async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    return (data || []) as Profile[]
  })

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Registered Users</h1>
          <p className="text-[#64748B] text-sm">{users?.length || 0} accounts</p>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Name</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Email</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Role</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(users || []).map(u => (
                    <tr key={u.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-[#172B3A]">{u.full_name || '—'}</td>
                      <td className="px-4 py-3 text-[#64748B]">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {formatLabel(u.role)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{formatDateTime(u.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!users || users.length === 0) && <EmptyState message="No users registered yet." />}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

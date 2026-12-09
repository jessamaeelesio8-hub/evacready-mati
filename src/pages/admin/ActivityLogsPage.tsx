import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { logService } from '../../services/dataService'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { formatDateTime } from '../../utils/constants'

export default function ActivityLogsPage() {
  const { data: logs, loading, error, refetch } = useData(() => logService.getRecent(100))

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Activity Logs</h1>
          <p className="text-[#64748B] text-sm">Recent system activity</p>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Action</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">User</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Table</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(logs || []).map(l => (
                  <tr key={l.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-[#172B3A]">{l.action}</td>
                    <td className="px-4 py-3 text-[#64748B]">{l.profile?.full_name || l.profile?.email || l.user_id.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-[#64748B]">{l.table_name || '—'}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">{formatDateTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!logs || logs.length === 0) && <EmptyState message="No activity logged yet." />}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

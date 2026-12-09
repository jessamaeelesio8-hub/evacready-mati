import { UserLayout } from '../../components/layout/UserLayout'
import { useData } from '../../hooks/useData'
import { announcementService } from '../../services/dataService'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { StatusBadge } from '../../components/common/Badge'
import { PRIORITY_COLORS, formatDateTime, formatLabel } from '../../utils/constants'
import { Bell, AlertTriangle } from 'lucide-react'

export default function AnnouncementsUserPage() {
  const { data: announcements, loading, error, refetch } = useData(() => announcementService.getPublished())

  return (
    <UserLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Emergency Announcements</h1>
          <p className="text-[#64748B] text-sm">Official updates from Mati City</p>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="space-y-3">
            {(announcements || []).map(a => (
              <div key={a.id} className={`bg-white rounded-xl border p-5 shadow-sm ${a.priority === 'urgent' ? 'border-red-300 bg-red-50' : a.priority === 'high' ? 'border-amber-200 bg-amber-50' : 'border-gray-100'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${a.priority === 'urgent' ? 'bg-red-100' : a.priority === 'high' ? 'bg-amber-100' : 'bg-blue-100'}`}>
                    {a.priority === 'urgent' || a.priority === 'high'
                      ? <AlertTriangle className={`w-4 h-4 ${a.priority === 'urgent' ? 'text-red-600' : 'text-amber-600'}`} />
                      : <Bell className="w-4 h-4 text-blue-600" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <StatusBadge status={a.priority} colors={PRIORITY_COLORS} />
                      <span className="text-xs text-[#64748B]">{formatLabel(a.category)}</span>
                    </div>
                    <h3 className="font-semibold text-[#172B3A]">{a.title}</h3>
                    <p className="text-sm text-[#64748B] mt-1">{a.description}</p>
                    <p className="text-xs text-[#64748B] mt-2">{formatDateTime(a.published_at || a.created_at)}</p>
                  </div>
                </div>
              </div>
            ))}
            {(!announcements || announcements.length === 0) && (
              <EmptyState message="No announcements at this time." icon={<Bell className="w-10 h-10 text-gray-300" />} />
            )}
          </div>
        )}
      </div>
    </UserLayout>
  )
}

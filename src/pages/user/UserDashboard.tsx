import { Link } from 'react-router-dom'
import { Map, Building2, AlertTriangle, Bell, FileText, ChevronRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useData } from '../../hooks/useData'
import { centerService, announcementService, affectedAreaService, reportService } from '../../services/dataService'
import { UserLayout } from '../../components/layout/UserLayout'
import { SectionLoader } from '../../components/common/Loader'
import { StatusBadge } from '../../components/common/Badge'
import { STATUS_COLORS, PRIORITY_COLORS, REPORT_STATUS_COLORS, SEVERITY_COLORS, formatDateTime, formatLabel } from '../../utils/constants'

export default function UserDashboard() {
  const { user, profile } = useAuth()

  const { data: centers, loading: lc } = useData(() => centerService.getPublished())
  const { data: announcements } = useData(() => announcementService.getPublished())
  const { data: areas } = useData(() => affectedAreaService.getVerified())
  const { data: myReports } = useData(() => reportService.getMyReports(user!.id), [user?.id])

  const urgentAnnouncements = (announcements || []).filter(a => a.priority === 'urgent' || a.priority === 'high')
  const availableCenters = (centers || []).filter(c => c.status === 'available')

  return (
    <UserLayout>
      <div className="space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Welcome, {profile?.full_name?.split(' ')[0] || 'Resident'}</h1>
          <p className="text-[#64748B] text-sm mt-1">Mati City Disaster Preparedness Platform</p>
        </div>

        {/* Urgent Announcements */}
        {urgentAnnouncements.length > 0 && (
          <div className="space-y-2">
            {urgentAnnouncements.slice(0, 2).map(a => (
              <div key={a.id} className={`rounded-xl p-4 border flex items-start gap-3 ${a.priority === 'urgent' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${a.priority === 'urgent' ? 'text-red-600' : 'text-amber-600'}`} />
                <div>
                  <p className={`font-semibold text-sm ${a.priority === 'urgent' ? 'text-red-800' : 'text-amber-800'}`}>{a.title}</p>
                  <p className={`text-xs mt-0.5 ${a.priority === 'urgent' ? 'text-red-700' : 'text-amber-700'}`}>{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Open Map', icon: Map, to: '/map', color: 'bg-[#123047] text-white' },
            { label: 'Find Centers', icon: Building2, to: '/map', color: 'bg-green-600 text-white' },
            { label: 'Submit Report', icon: FileText, to: '/my-reports', color: 'bg-amber-500 text-white' },
            { label: 'Announcements', icon: Bell, to: '/announcements', color: 'bg-purple-600 text-white' },
          ].map(item => (
            <Link key={item.label} to={item.to} className={`${item.color} rounded-xl p-4 flex flex-col items-center gap-2 text-center hover:opacity-90 transition-opacity`}>
              <item.icon className="w-6 h-6" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Center Summary */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#172B3A]">Evacuation Centers</h2>
            <Link to="/map" className="text-xs text-[#123047] hover:underline flex items-center gap-1">View Map <ChevronRight className="w-3 h-3" /></Link>
          </div>
          {lc ? <SectionLoader /> : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Total', value: centers?.length || 0, color: 'text-[#172B3A]' },
                { label: 'Available', value: availableCenters.length, color: 'text-green-600' },
                { label: 'Nearly Full', value: (centers || []).filter(c => c.status === 'nearly_full').length, color: 'text-amber-600' },
                { label: 'Full', value: (centers || []).filter(c => c.status === 'full').length, color: 'text-red-600' },
              ].map(s => (
                <div key={s.label} className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-[#64748B] mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 space-y-2">
            {(centers || []).slice(0, 3).map(c => (
              <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-[#172B3A]">{c.name}</p>
                  <p className="text-xs text-[#64748B]">{c.barangay?.name} · {c.current_occupancy}/{c.max_capacity}</p>
                </div>
                <StatusBadge status={c.status} colors={STATUS_COLORS} />
              </div>
            ))}
          </div>
        </div>

        {/* Active Hazards */}
        {(areas || []).length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[#172B3A]">Active Hazard Areas</h2>
              <Link to="/map" className="text-xs text-[#123047] hover:underline flex items-center gap-1">View Map <ChevronRight className="w-3 h-3" /></Link>
            </div>
            <div className="space-y-2">
              {(areas || []).slice(0, 4).map(a => (
                <div key={a.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#172B3A]">{a.name}</p>
                    <p className="text-xs text-[#64748B]">{formatLabel(a.hazard_type)} · {a.barangay?.name}</p>
                  </div>
                  <StatusBadge status={a.severity} colors={SEVERITY_COLORS} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Reports */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#172B3A]">My Reports</h2>
            <Link to="/my-reports" className="text-xs text-[#123047] hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></Link>
          </div>
          {(myReports || []).length === 0 ? (
            <p className="text-[#64748B] text-sm text-center py-4">No reports submitted yet.</p>
          ) : (
            <div className="space-y-2">
              {(myReports || []).slice(0, 3).map(r => (
                <div key={r.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-[#172B3A]">{r.title}</p>
                    <p className="text-xs text-[#64748B]">{formatDateTime(r.created_at)}</p>
                  </div>
                  <StatusBadge status={r.status} colors={REPORT_STATUS_COLORS} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-amber-800 text-xs">
            <strong>⚠ Important:</strong> In case of immediate danger, follow official emergency instructions and contact verified emergency services. Information on this platform may not reflect real-time conditions.
          </p>
        </div>
      </div>
    </UserLayout>
  )
}

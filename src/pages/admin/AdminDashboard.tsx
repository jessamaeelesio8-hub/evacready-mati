import { Building2, AlertTriangle, FileText, Store, Users, TrendingUp, CheckCircle } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useData } from '../../hooks/useData'
import { dashboardService, reportService, logService } from '../../services/dataService'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState } from '../../components/common/States'
import { formatDateTime, formatLabel } from '../../utils/constants'

const CHART_COLORS = ['#16A34A', '#F59E0B', '#DC2626', '#9CA3AF', '#1D4ED8', '#7C3AED']

function KpiCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: any; color: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[#64748B] text-sm">{label}</p>
          <p className="text-3xl font-bold text-[#172B3A] mt-1">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { data: stats, loading: sl, error: se, refetch } = useData(() => dashboardService.getStats())
  const { data: reportsByStatus } = useData(() => dashboardService.getReportsByStatus())
  const { data: areasByHazard } = useData(() => dashboardService.getAreasByHazard())
  const { data: recentReports } = useData(() => reportService.getAll({ status: 'pending' }))
  const { data: logs } = useData(() => logService.getRecent(10))

  if (sl) return <AdminLayout><SectionLoader /></AdminLayout>
  if (se) return <AdminLayout><ErrorState message={se} onRetry={refetch} /></AdminLayout>

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Admin Dashboard</h1>
          <p className="text-[#64748B] text-sm mt-1">EvacReady Mati — Mati City, Davao Oriental</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <KpiCard label="Total Centers" value={stats?.total_centers ?? 0} icon={Building2} color="bg-blue-50 text-blue-600" />
          <KpiCard label="Available Centers" value={stats?.available_centers ?? 0} icon={CheckCircle} color="bg-green-50 text-green-600" />
          <KpiCard label="Nearly Full" value={stats?.nearly_full_centers ?? 0} icon={TrendingUp} color="bg-amber-50 text-amber-600" />
          <KpiCard label="Full Centers" value={stats?.full_centers ?? 0} icon={AlertTriangle} color="bg-red-50 text-red-600" />
          <KpiCard label="Affected Areas" value={stats?.total_affected_areas ?? 0} icon={AlertTriangle} color="bg-orange-50 text-orange-600" />
          <KpiCard label="Pending Reports" value={stats?.pending_reports ?? 0} icon={FileText} color="bg-purple-50 text-purple-600" />
          <KpiCard label="Total Stores" value={stats?.total_stores ?? 0} icon={Store} color="bg-cyan-50 text-cyan-600" />
          <KpiCard label="Registered Users" value={stats?.total_users ?? 0} icon={Users} color="bg-indigo-50 text-indigo-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-[#172B3A] mb-4">Reports by Status</h3>
            {reportsByStatus && reportsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={reportsByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${formatLabel(String(name))}: ${value}`}>
                    {reportsByStatus.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, formatLabel(String(n))]} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-[#64748B] text-sm text-center py-8">No report data</p>}
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-[#172B3A] mb-4">Affected Areas by Hazard</h3>
            {areasByHazard && areasByHazard.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={areasByHazard}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} tickFormatter={v => formatLabel(String(v))} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v, n) => [v, formatLabel(String(n))]} />
                  <Bar dataKey="value" fill="#123047" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-[#64748B] text-sm text-center py-8">No hazard data</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-[#172B3A]">Pending Community Reports</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {(recentReports || []).slice(0, 5).map(r => (
              <div key={r.id} className="px-5 py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#172B3A]">{r.title}</p>
                  <p className="text-xs text-[#64748B]">{formatLabel(r.category)} · {formatDateTime(r.created_at)}</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full flex-shrink-0">Pending</span>
              </div>
            ))}
            {(!recentReports || recentReports.length === 0) && (
              <p className="text-[#64748B] text-sm text-center py-8">No pending reports</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-[#172B3A]">Recent Activity</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {(logs || []).map(l => (
              <div key={l.id} className="px-5 py-3">
                <p className="text-sm text-[#172B3A]">{l.action}</p>
                <p className="text-xs text-[#64748B]">{l.profile?.full_name || l.profile?.email} · {formatDateTime(l.created_at)}</p>
              </div>
            ))}
            {(!logs || logs.length === 0) && (
              <p className="text-[#64748B] text-sm text-center py-8">No activity yet</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

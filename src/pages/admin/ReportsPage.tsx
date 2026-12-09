import { useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { reportService } from '../../services/dataService'
import { Modal } from '../../components/common/Modal'
import { Select, Textarea } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/Badge'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { REPORT_STATUS_COLORS, formatDateTime, formatLabel } from '../../utils/constants'
import type { CommunityReport } from '../../types'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'verified', label: 'Verified' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
]

const CATEGORY_OPTIONS = [
  { value: 'flooding', label: 'Flooding' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'blocked_road', label: 'Blocked Road' },
  { value: 'damaged_infrastructure', label: 'Damaged Infrastructure' },
  { value: 'relief_shortage', label: 'Relief Shortage' },
  { value: 'water_shortage', label: 'Water Shortage' },
  { value: 'incorrect_info', label: 'Incorrect Information' },
  { value: 'other', label: 'Other' },
]

function ReviewForm({ report, onSave, onClose }: { report: CommunityReport; onSave: () => void; onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(report.status)
  const [remarks, setRemarks] = useState(report.admin_remarks || '')

  const handleSave = async () => {
    setLoading(true)
    await reportService.update(report.id, { status: status as any, admin_remarks: remarks })
    setLoading(false)
    onSave()
  }

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="font-medium text-[#172B3A]">{report.title}</p>
        <p className="text-sm text-[#64748B] mt-1">{formatLabel(report.category)} · {report.barangay?.name}</p>
        <p className="text-sm text-[#172B3A] mt-2">{report.description}</p>
        <p className="text-xs text-[#64748B] mt-2">Submitted: {formatDateTime(report.created_at)}</p>
      </div>
      <Select label="Update Status" value={status} onChange={e => setStatus(e.target.value as any)} options={STATUS_OPTIONS} />
      <Textarea label="Admin Remarks" value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add remarks or notes..." />
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button loading={loading} onClick={handleSave}>Save Review</Button>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [reviewing, setReviewing] = useState<CommunityReport | null>(null)

  const { data: reports, loading, error, refetch } = useData(
    () => reportService.getAll({ status: filterStatus || undefined, category: filterCategory || undefined }),
    [filterStatus, filterCategory]
  )

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Community Reports</h1>
          <p className="text-[#64748B] text-sm">{reports?.length || 0} reports</p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Categories</option>
            {CATEGORY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Title</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Category</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Barangay</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Submitted</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(reports || []).map(r => (
                    <tr key={r.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-[#172B3A] max-w-48 truncate">{r.title}</td>
                      <td className="px-4 py-3 text-[#64748B]">{formatLabel(r.category)}</td>
                      <td className="px-4 py-3 text-[#64748B]">{r.barangay?.name || '—'}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{formatDateTime(r.created_at)}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} colors={REPORT_STATUS_COLORS} /></td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="secondary" onClick={() => setReviewing(r)}>Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!reports || reports.length === 0) && <EmptyState message="No reports found." />}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={!!reviewing} onClose={() => setReviewing(null)} title="Review Report" size="lg">
        {reviewing && <ReviewForm report={reviewing} onSave={() => { setReviewing(null); refetch() }} onClose={() => setReviewing(null)} />}
      </Modal>
    </AdminLayout>
  )
}

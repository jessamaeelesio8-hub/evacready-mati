import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { UserLayout } from '../../components/layout/UserLayout'
import { useAuth } from '../../hooks/useAuth'
import { useData } from '../../hooks/useData'
import { reportService, barangayService } from '../../services/dataService'
import { reportSchema, type ReportInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/Badge'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { REPORT_STATUS_COLORS, formatDateTime, formatLabel } from '../../utils/constants'
import type { CommunityReport } from '../../types'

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

function ReportForm({ barangays, onSave, onClose }: { barangays: any[]; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { user } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReportInput>({
    resolver: zodResolver(reportSchema) as any,
  })

  const onSubmit = async (data: ReportInput) => {
    setServerError('')
    const payload = {
      ...data,
      user_id: user!.id,
      status: 'pending' as const,
      photo_urls: [],
      admin_remarks: null,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
    }
    const { error } = await reportService.create(payload)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Input label="Report Title *" placeholder="Brief description of the issue" error={errors.title?.message} {...register('title')} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select label="Category *" options={CATEGORY_OPTIONS} placeholder="Select category" error={errors.category?.message} {...register('category')} />
        <Select label="Barangay *" options={(barangays || []).map(b => ({ value: b.id, label: b.name }))} placeholder="Select barangay" error={errors.barangay_id?.message} {...register('barangay_id')} />
      </div>
      <Textarea label="Description *" rows={4} placeholder="Describe the situation in detail..." error={errors.description?.message} {...register('description')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Latitude (optional)" type="number" step="any" placeholder="6.9530" {...register('latitude')} />
        <Input label="Longitude (optional)" type="number" step="any" placeholder="126.2144" {...register('longitude')} />
      </div>
      <p className="text-xs text-[#64748B]">Your report will be reviewed by the admin before being published.</p>
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>Submit Report</Button>
      </div>
    </form>
  )
}

export default function MyReportsPage() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState<CommunityReport | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: reports, loading, error, refetch } = useData(
    () => reportService.getMyReports(user!.id),
    [user?.id]
  )
  const { data: barangays } = useData(() => barangayService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await reportService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <UserLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">My Reports</h1>
            <p className="text-[#64748B] text-sm">{reports?.length || 0} submitted reports</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowForm(true)}>Submit Report</Button>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="space-y-3">
            {(reports || []).map(r => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={r.status} colors={REPORT_STATUS_COLORS} />
                      <span className="text-xs text-[#64748B]">{formatLabel(r.category)}</span>
                    </div>
                    <h3 className="font-semibold text-[#172B3A]">{r.title}</h3>
                    <p className="text-sm text-[#64748B] mt-1 line-clamp-2">{r.description}</p>
                    {r.admin_remarks && (
                      <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-700"><strong>Admin:</strong> {r.admin_remarks}</p>
                      </div>
                    )}
                    <p className="text-xs text-[#64748B] mt-2">{formatDateTime(r.created_at)}</p>
                  </div>
                  {r.status === 'pending' && (
                    <button onClick={() => setDeleting(r)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {(!reports || reports.length === 0) && (
              <EmptyState message="You haven't submitted any reports yet." />
            )}
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Submit Community Report" size="lg">
        <ReportForm barangays={barangays || []} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Report"
        message={`Delete "${deleting?.title}"? This cannot be undone.`}
      />
    </UserLayout>
  )
}

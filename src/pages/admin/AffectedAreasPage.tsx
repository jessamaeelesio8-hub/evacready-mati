import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { affectedAreaService, eventService, barangayService } from '../../services/dataService'
import { affectedAreaSchema, type AffectedAreaInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/Badge'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { SEVERITY_COLORS, VERIFICATION_COLORS, formatDateTime, formatLabel } from '../../utils/constants'
import type { AffectedArea } from '../../types'

const HAZARD_OPTIONS = [
  { value: 'flooding', label: 'Flooding' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'road_damage', label: 'Road Damage' },
  { value: 'fallen_trees', label: 'Fallen Trees' },
  { value: 'storm_damage', label: 'Storm Damage' },
  { value: 'other', label: 'Other' },
]

const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const VERIFICATION_OPTIONS = [
  { value: 'reported', label: 'Reported' },
  { value: 'verified', label: 'Verified' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
]

function AreaForm({ area, events, barangays, onSave, onClose }: {
  area?: AffectedArea | null
  events: any[]
  barangays: any[]
  onSave: () => void
  onClose: () => void
}) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AffectedAreaInput>({
    resolver: zodResolver(affectedAreaSchema) as any,
    defaultValues: area ? {
      event_id: area.event_id,
      barangay_id: area.barangay_id,
      name: area.name,
      hazard_type: area.hazard_type,
      severity: area.severity,
      description: area.description || '',
      latitude: area.latitude,
      longitude: area.longitude,
      verification_status: area.verification_status,
    } : { verification_status: 'reported', severity: 'moderate' },
  })

  const onSubmit = async (data: AffectedAreaInput) => {
    setServerError('')
    const payload = { ...data, reported_at: area?.reported_at || new Date().toISOString() }
    const { error } = area
      ? await affectedAreaService.update(area.id, payload)
      : await affectedAreaService.create(payload as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select label="Disaster Event *" options={events.map(e => ({ value: e.id, label: e.name }))} placeholder="Select event" error={errors.event_id?.message} {...register('event_id')} />
        <Select label="Barangay *" options={barangays.map(b => ({ value: b.id, label: b.name }))} placeholder="Select barangay" error={errors.barangay_id?.message} {...register('barangay_id')} />
        <Input label="Area Name *" error={errors.name?.message} {...register('name')} className="md:col-span-2" />
        <Select label="Hazard Type *" options={HAZARD_OPTIONS} error={errors.hazard_type?.message} {...register('hazard_type')} />
        <Select label="Severity *" options={SEVERITY_OPTIONS} error={errors.severity?.message} {...register('severity')} />
        <Input label="Latitude *" type="number" step="any" error={errors.latitude?.message} {...register('latitude')} />
        <Input label="Longitude *" type="number" step="any" error={errors.longitude?.message} {...register('longitude')} />
        <Select label="Verification Status *" options={VERIFICATION_OPTIONS} error={errors.verification_status?.message} {...register('verification_status')} />
      </div>
      <Textarea label="Description" {...register('description')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{area ? 'Update' : 'Create'} Area</Button>
      </div>
    </form>
  )
}

export default function AffectedAreasPage() {
  const [filterEvent, setFilterEvent] = useState('')
  const [filterHazard, setFilterHazard] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AffectedArea | null>(null)
  const [deleting, setDeleting] = useState<AffectedArea | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: areas, loading, error, refetch } = useData(
    () => affectedAreaService.getAll({
      event_id: filterEvent || undefined,
      hazard_type: filterHazard || undefined,
      verification_status: filterStatus || undefined,
    }),
    [filterEvent, filterHazard, filterStatus]
  )
  const { data: events } = useData(() => eventService.getAll())
  const { data: barangays } = useData(() => barangayService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await affectedAreaService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Affected Areas</h1>
            <p className="text-[#64748B] text-sm">{areas?.length || 0} records</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>Add Area</Button>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Events</option>
            {(events || []).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select value={filterHazard} onChange={e => setFilterHazard(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Hazards</option>
            {HAZARD_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Statuses</option>
            {VERIFICATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Name</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Hazard</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Barangay</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Severity</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Reported</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(areas || []).map(a => (
                    <tr key={a.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-[#172B3A]">{a.name}</td>
                      <td className="px-4 py-3 text-[#64748B]">{formatLabel(a.hazard_type)}</td>
                      <td className="px-4 py-3 text-[#64748B]">{a.barangay?.name || '—'}</td>
                      <td className="px-4 py-3"><StatusBadge status={a.severity} colors={SEVERITY_COLORS} /></td>
                      <td className="px-4 py-3"><StatusBadge status={a.verification_status} colors={VERIFICATION_COLORS} /></td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{formatDateTime(a.reported_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setEditing(a); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleting(a)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!areas || areas.length === 0) && <EmptyState message="No affected areas recorded." />}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Affected Area' : 'Add Affected Area'} size="xl">
        <AreaForm area={editing} events={events || []} barangays={barangays || []} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Affected Area" message={`Delete "${deleting?.name}"?`} />
    </AdminLayout>
  )
}

import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Eye, EyeOff } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { centerService, barangayService } from '../../services/dataService'
import { centerSchema, type CenterInput } from '../../validation/schemas'
import { STATUS_COLORS as _SC } from '../../utils/constants'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea, Checkbox } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/Badge'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { STATUS_COLORS, formatDateTime, getCapacityPercent } from '../../utils/constants'
import type { EvacuationCenter } from '../../types'

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'nearly_full', label: 'Nearly Full' },
  { value: 'full', label: 'Full' },
  { value: 'unavailable', label: 'Temporarily Unavailable' },
]

const FACILITIES_LIST = ['Restrooms', 'Water Supply', 'Electricity', 'Medical Area', 'Kitchen', 'Sleeping Area', 'Parking', 'Wheelchair Access']

function CenterForm({ center, barangays, onSave, onClose }: {
  center?: EvacuationCenter | null
  barangays: any[]
  onSave: () => void
  onClose: () => void
}) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<CenterInput>({
    resolver: zodResolver(centerSchema) as any,
    defaultValues: center ? {
      name: center.name,
      description: center.description || '',
      barangay_id: center.barangay_id,
      address: center.address,
      latitude: center.latitude,
      longitude: center.longitude,
      contact_number: center.contact_number || '',
      max_capacity: center.max_capacity,
      current_occupancy: center.current_occupancy,
      facilities: center.facilities || [],
      status: center.status,
      is_published: center.is_published,
    } : { status: 'available', is_published: false, facilities: [], current_occupancy: 0 },
  })

  const onSubmit = async (data: CenterInput) => {
    setServerError('')
    const payload = { ...data, last_updated: new Date().toISOString() }
    const { error } = center
      ? await centerService.update(center.id, payload)
      : await centerService.create(payload as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  const barangayOptions = barangays.map(b => ({ value: b.id, label: b.name }))

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Center Name *" error={errors.name?.message} {...register('name')} />
        <Select label="Barangay *" options={barangayOptions} placeholder="Select barangay" error={errors.barangay_id?.message} {...register('barangay_id')} />
        <Input label="Address *" error={errors.address?.message} {...register('address')} className="md:col-span-2" />
        <Input label="Latitude *" type="number" step="any" placeholder="6.9530" error={errors.latitude?.message} {...register('latitude')} />
        <Input label="Longitude *" type="number" step="any" placeholder="126.2144" error={errors.longitude?.message} {...register('longitude')} />
        <Input label="Contact Number" error={errors.contact_number?.message} {...register('contact_number')} />
        <Select label="Status *" options={STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
        <Input label="Max Capacity *" type="number" error={errors.max_capacity?.message} {...register('max_capacity')} />
        <Input label="Current Occupancy *" type="number" error={errors.current_occupancy?.message} {...register('current_occupancy')} />
      </div>
      <Textarea label="Description" {...register('description')} />
      <div>
        <p className="text-sm font-medium text-[#172B3A] mb-2">Facilities</p>
        <Controller
          name="facilities"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-2">
              {FACILITIES_LIST.map(f => (
                <Checkbox
                  key={f}
                  label={f}
                  checked={field.value?.includes(f)}
                  onChange={e => {
                    const current = field.value || []
                    field.onChange(e.target.checked ? [...current, f] : current.filter(x => x !== f))
                  }}
                />
              ))}
            </div>
          )}
        />
      </div>
      <Controller name="is_published" control={control} render={({ field }) => (
        <Checkbox label="Publish this center (visible to residents)" checked={field.value} onChange={e => field.onChange(e.target.checked)} />
      )} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{center ? 'Update' : 'Create'} Center</Button>
      </div>
    </form>
  )
}

export default function CentersPage() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterBarangay, setFilterBarangay] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<EvacuationCenter | null>(null)
  const [deleting, setDeleting] = useState<EvacuationCenter | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: centers, loading, error, refetch } = useData(() =>
    centerService.getAll({ search: search || undefined, status: filterStatus || undefined, barangay_id: filterBarangay || undefined }),
    [search, filterStatus, filterBarangay]
  )
  const { data: barangays } = useData(() => barangayService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await centerService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  const barangayOptions = [{ value: '', label: 'All Barangays' }, ...(barangays || []).map(b => ({ value: b.id, label: b.name }))]

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Evacuation Centers</h1>
            <p className="text-[#64748B] text-sm">{centers?.length || 0} centers in Mati City</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>Add Center</Button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search centers..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-[#123047]" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select value={filterBarangay} onChange={e => setFilterBarangay(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none bg-white">
            {barangayOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Table */}
        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Name</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Barangay</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Capacity</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Published</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Updated</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(centers || []).map(c => {
                    const pct = getCapacityPercent(c.current_occupancy, c.max_capacity)
                    return (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-medium text-[#172B3A]">{c.name}</td>
                        <td className="px-4 py-3 text-[#64748B]">{c.barangay?.name || '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: STATUS_COLORS[c.status]?.dot }} />
                            </div>
                            <span className="text-xs text-[#64748B]">{c.current_occupancy}/{c.max_capacity}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} colors={STATUS_COLORS} /></td>
                        <td className="px-4 py-3">
                          {c.is_published ? <Eye className="w-4 h-4 text-green-600" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#64748B]">{formatDateTime(c.last_updated)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => { setEditing(c); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => setDeleting(c)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {(!centers || centers.length === 0) && <EmptyState message="No evacuation centers found." />}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Evacuation Center' : 'Add Evacuation Center'} size="xl">
        <CenterForm
          center={editing}
          barangays={barangays || []}
          onSave={() => { setShowForm(false); refetch() }}
          onClose={() => setShowForm(false)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Evacuation Center"
        message={`Are you sure you want to delete "${deleting?.name}"? This action cannot be undone.`}
      />
    </AdminLayout>
  )
}

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { eventService } from '../../services/dataService'
import { disasterEventSchema, type DisasterEventInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea, Checkbox } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { formatDateTime, formatLabel } from '../../utils/constants'
import type { DisasterEvent } from '../../types'

const TYPE_OPTIONS = [
  { value: 'typhoon', label: 'Typhoon' },
  { value: 'flood', label: 'Flood' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'severe_weather', label: 'Severe Weather' },
  { value: 'other', label: 'Other' },
]

function EventForm({ event, onSave, onClose }: { event?: DisasterEvent | null; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DisasterEventInput>({
    resolver: zodResolver(disasterEventSchema) as any,
    defaultValues: event ? {
      name: event.name, event_type: event.event_type, description: event.description || '',
      started_at: event.started_at?.slice(0, 16), ended_at: event.ended_at?.slice(0, 16) || '',
      is_active: event.is_active,
    } : { is_active: true },
  })

  const onSubmit = async (data: DisasterEventInput) => {
    setServerError('')
    const { error } = event ? await eventService.update(event.id, data) : await eventService.create(data as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Input label="Event Name *" error={errors.name?.message} {...register('name')} />
      <Select label="Event Type *" options={TYPE_OPTIONS} error={errors.event_type?.message} {...register('event_type')} />
      <Textarea label="Description" {...register('description')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Started At *" type="datetime-local" error={errors.started_at?.message} {...register('started_at')} />
        <Input label="Ended At" type="datetime-local" {...register('ended_at')} />
      </div>
      <Checkbox label="Currently Active" {...register('is_active')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{event ? 'Update' : 'Create'} Event</Button>
      </div>
    </form>
  )
}

export default function EventsPage() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<DisasterEvent | null>(null)
  const [deleting, setDeleting] = useState<DisasterEvent | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: events, loading, error, refetch } = useData(() => eventService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await eventService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Disaster Events</h1>
            <p className="text-[#64748B] text-sm">{events?.length || 0} events</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>Add Event</Button>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="space-y-3">
            {(events || []).map(e => (
              <div key={e.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-[#64748B]">{formatLabel(e.event_type)}</span>
                    {e.is_active && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Active</span>}
                  </div>
                  <h3 className="font-semibold text-[#172B3A]">{e.name}</h3>
                  {e.description && <p className="text-sm text-[#64748B] mt-1">{e.description}</p>}
                  <p className="text-xs text-[#64748B] mt-2">Started: {formatDateTime(e.started_at)}{e.ended_at ? ` · Ended: ${formatDateTime(e.ended_at)}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setEditing(e); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => setDeleting(e)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
            {(!events || events.length === 0) && <EmptyState message="No disaster events recorded." />}
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Event' : 'Add Disaster Event'} size="lg">
        <EventForm event={editing} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Event" message={`Delete "${deleting?.name}"?`} />
    </AdminLayout>
  )
}

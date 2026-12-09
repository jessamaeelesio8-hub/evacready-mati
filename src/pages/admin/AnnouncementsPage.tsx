import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { announcementService, eventService } from '../../services/dataService'
import { announcementSchema, type AnnouncementInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea, Checkbox } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/Badge'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { PRIORITY_COLORS, formatDateTime, formatLabel } from '../../utils/constants'
import type { Announcement } from '../../types'
import { useAuth } from '../../hooks/useAuth'

const CATEGORY_OPTIONS = [
  { value: 'evacuation_notice', label: 'Evacuation Notice' },
  { value: 'typhoon_advisory', label: 'Typhoon Advisory' },
  { value: 'flood_warning', label: 'Flood Warning' },
  { value: 'landslide_warning', label: 'Landslide Warning' },
  { value: 'relief_distribution', label: 'Relief Distribution' },
  { value: 'center_update', label: 'Center Update' },
  { value: 'general', label: 'General Emergency Notice' },
]

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

function AnnouncementForm({ announcement, events, onSave, onClose }: { announcement?: Announcement | null; events: any[]; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { user } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AnnouncementInput>({
    resolver: zodResolver(announcementSchema) as any,
    defaultValues: announcement ? {
      title: announcement.title, description: announcement.description,
      category: announcement.category, priority: announcement.priority,
      event_id: announcement.event_id, is_published: announcement.is_published,
      expires_at: announcement.expires_at,
    } : { priority: 'normal', is_published: false },
  })

  const onSubmit = async (data: AnnouncementInput) => {
    setServerError('')
    const payload = {
      ...data,
      created_by: user!.id,
      published_at: data.is_published ? new Date().toISOString() : null,
    }
    const { error } = announcement
      ? await announcementService.update(announcement.id, payload)
      : await announcementService.create(payload as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  const eventOptions = [{ value: '', label: 'None' }, ...events.map(e => ({ value: e.id, label: e.name }))]

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Input label="Title *" error={errors.title?.message} {...register('title')} />
      <Textarea label="Description *" rows={4} error={errors.description?.message} {...register('description')} />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Category *" options={CATEGORY_OPTIONS} error={errors.category?.message} {...register('category')} />
        <Select label="Priority *" options={PRIORITY_OPTIONS} error={errors.priority?.message} {...register('priority')} />
        <Select label="Related Event" options={eventOptions} {...register('event_id')} />
        <Input label="Expires At" type="datetime-local" {...register('expires_at')} />
      </div>
      <Checkbox label="Publish immediately" {...register('is_published')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{announcement ? 'Update' : 'Create'} Announcement</Button>
      </div>
    </form>
  )
}

export default function AnnouncementsPage() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Announcement | null>(null)
  const [deleting, setDeleting] = useState<Announcement | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: announcements, loading, error, refetch } = useData(() => announcementService.getAll())
  const { data: events } = useData(() => eventService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await announcementService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Announcements</h1>
            <p className="text-[#64748B] text-sm">{announcements?.length || 0} announcements</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>New Announcement</Button>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="space-y-3">
            {(announcements || []).map(a => (
              <div key={a.id} className={`bg-white rounded-xl border p-5 shadow-sm ${a.priority === 'urgent' ? 'border-red-200' : 'border-gray-100'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={a.priority} colors={PRIORITY_COLORS} />
                      <span className="text-xs text-[#64748B]">{formatLabel(a.category)}</span>
                      {a.is_published ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Published</span> : <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Draft</span>}
                    </div>
                    <h3 className="font-semibold text-[#172B3A]">{a.title}</h3>
                    <p className="text-sm text-[#64748B] mt-1 line-clamp-2">{a.description}</p>
                    <p className="text-xs text-[#64748B] mt-2">{formatDateTime(a.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditing(a); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleting(a)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))}
            {(!announcements || announcements.length === 0) && <EmptyState message="No announcements yet." />}
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Announcement' : 'New Announcement'} size="lg">
        <AnnouncementForm announcement={editing} events={events || []} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Announcement" message={`Delete "${deleting?.title}"?`} />
    </AdminLayout>
  )
}

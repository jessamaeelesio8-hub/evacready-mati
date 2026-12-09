import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { barangayService } from '../../services/dataService'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import type { Barangay } from '../../types'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  district: z.string().optional(),
})
type FormInput = z.infer<typeof schema>

function BarangayForm({ barangay, onSave, onClose }: { barangay?: Barangay | null; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: barangay ? { name: barangay.name, district: barangay.district || '' } : {},
  })

  const onSubmit = async (data: FormInput) => {
    setServerError('')
    const { error } = barangay ? await barangayService.update(barangay.id, data) : await barangayService.create(data as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Input label="Barangay Name *" error={errors.name?.message} {...register('name')} />
      <Input label="District" placeholder="e.g. District 1" {...register('district')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{barangay ? 'Update' : 'Add'} Barangay</Button>
      </div>
    </form>
  )
}

export default function BarangaysPage() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Barangay | null>(null)
  const [deleting, setDeleting] = useState<Barangay | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: barangays, loading, error, refetch } = useData(() => barangayService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await barangayService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Barangays</h1>
            <p className="text-[#64748B] text-sm">{barangays?.length || 0} barangays in Mati City</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>Add Barangay</Button>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Barangay Name</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">District</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(barangays || []).map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-[#172B3A]">{b.name}</td>
                    <td className="px-4 py-3 text-[#64748B]">{b.district || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditing(b); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => setDeleting(b)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!barangays || barangays.length === 0) && <EmptyState message="No barangays added yet." />}
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Barangay' : 'Add Barangay'}>
        <BarangayForm barangay={editing} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Barangay" message={`Delete "${deleting?.name}"? This may affect related records.`} />
    </AdminLayout>
  )
}

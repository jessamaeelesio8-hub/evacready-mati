import { useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { storeService, barangayService } from '../../services/dataService'
import { storeSchema, type StoreInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea, Checkbox } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { formatDateTime, formatLabel } from '../../utils/constants'
import type { Store } from '../../types'

const CATEGORY_OPTIONS = [
  { value: 'grocery', label: 'Grocery Store' },
  { value: 'market', label: 'Public Market' },
  { value: 'sari_sari', label: 'Sari-sari Store' },
  { value: 'food_store', label: 'Food Store' },
  { value: 'water_refilling', label: 'Water-refilling Station' },
  { value: 'water_supplier', label: 'Drinking Water Supplier' },
  { value: 'other', label: 'Other Essential Store' },
]

function StoreForm({ store, barangays, onSave, onClose }: { store?: Store | null; barangays: any[]; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<StoreInput>({
    resolver: zodResolver(storeSchema) as any,
    defaultValues: store ? {
      name: store.name, category: store.category, barangay_id: store.barangay_id,
      address: store.address, latitude: store.latitude, longitude: store.longitude,
      contact_number: store.contact_number || '', operating_hours: store.operating_hours || '',
      description: store.description || '', is_verified: store.is_verified, is_published: store.is_published,
    } : { is_verified: false, is_published: false },
  })

  const onSubmit = async (data: StoreInput) => {
    setServerError('')
    const { error } = store ? await storeService.update(store.id, data) : await storeService.create(data as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Business Name *" error={errors.name?.message} {...register('name')} />
        <Select label="Category *" options={CATEGORY_OPTIONS} placeholder="Select category" error={errors.category?.message} {...register('category')} />
        <Select label="Barangay *" options={(barangays || []).map(b => ({ value: b.id, label: b.name }))} placeholder="Select barangay" error={errors.barangay_id?.message} {...register('barangay_id')} />
        <Input label="Address *" error={errors.address?.message} {...register('address')} />
        <Input label="Latitude *" type="number" step="any" placeholder="6.9530" error={errors.latitude?.message} {...register('latitude')} />
        <Input label="Longitude *" type="number" step="any" placeholder="126.2144" error={errors.longitude?.message} {...register('longitude')} />
        <Input label="Contact Number" {...register('contact_number')} />
        <Input label="Operating Hours" placeholder="Mon-Sat 8AM-6PM" {...register('operating_hours')} />
      </div>
      <Textarea label="Description" {...register('description')} />
      <div className="flex gap-4">
        <Checkbox label="Verified" {...register('is_verified')} />
        <Checkbox label="Published (visible to residents)" {...register('is_published')} />
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{store ? 'Update' : 'Create'} Store</Button>
      </div>
    </form>
  )
}

export default function StoresPage() {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Store | null>(null)
  const [deleting, setDeleting] = useState<Store | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: stores, loading, error, refetch } = useData(() =>
    storeService.getAll({ search: search || undefined, category: filterCategory || undefined }),
    [search, filterCategory]
  )
  const { data: barangays } = useData(() => barangayService.getAll())

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    await storeService.delete(deleting.id)
    setDeleteLoading(false)
    setDeleting(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Stores & Water Stations</h1>
            <p className="text-[#64748B] text-sm">{stores?.length || 0} listings</p>
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditing(null); setShowForm(true) }}>Add Store</Button>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search stores..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-[#123047]" />
          </div>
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
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Name</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Category</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Barangay</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Contact</th>
                    <th className="text-left px-4 py-3 font-medium text-[#64748B]">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(stores || []).map(s => (
                    <tr key={s.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-[#172B3A]">{s.name}</td>
                      <td className="px-4 py-3 text-[#64748B]">{formatLabel(s.category)}</td>
                      <td className="px-4 py-3 text-[#64748B]">{s.barangay?.name || '—'}</td>
                      <td className="px-4 py-3 text-[#64748B]">{s.contact_number || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {s.is_verified && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Verified</span>}
                          {s.is_published && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Published</span>}
                          {!s.is_published && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Draft</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setEditing(s); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleting(s)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!stores || stores.length === 0) && <EmptyState message="No stores found." />}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Store' : 'Add Store'} size="xl">
        <StoreForm store={editing} barangays={barangays || []} onSave={() => { setShowForm(false); refetch() }} onClose={() => setShowForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Store" message={`Delete "${deleting?.name}"?`} />
    </AdminLayout>
  )
}

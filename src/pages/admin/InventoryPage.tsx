import { useState } from 'react'
import { Plus, Pencil, Trash2, ArrowDown } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { useData } from '../../hooks/useData'
import { supplyService, inventoryService, centerService } from '../../services/dataService'
import { inventoryTxSchema, type InventoryTxInput } from '../../validation/schemas'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Input, Select, Textarea } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { SectionLoader } from '../../components/common/Loader'
import { ErrorState, EmptyState } from '../../components/common/States'
import { formatLabel } from '../../utils/constants'
import type { SupplyItem } from '../../types'
import { useAuth } from '../../hooks/useAuth'

const CATEGORY_OPTIONS = [
  { value: 'food', label: 'Food' },
  { value: 'water', label: 'Drinking Water' },
  { value: 'hygiene', label: 'Hygiene Kits' },
  { value: 'medical', label: 'Medical Supplies' },
  { value: 'blankets', label: 'Blankets' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'other', label: 'Other' },
]

const supplySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  category: z.enum(['food', 'water', 'hygiene', 'medical', 'blankets', 'clothing', 'other']),
  unit: z.string().min(1, 'Unit is required'),
  description: z.string().optional(),
})
type SupplyInput = z.infer<typeof supplySchema>

function SupplyForm({ supply, onSave, onClose }: { supply?: SupplyItem | null; onSave: () => void; onClose: () => void }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SupplyInput>({
    resolver: zodResolver(supplySchema),
    defaultValues: supply
      ? { name: supply.name, category: supply.category, unit: supply.unit, description: supply.description || '' }
      : {},
  })

  const onSubmit = async (data: SupplyInput) => {
    setServerError('')
    const { error } = supply
      ? await supplyService.update(supply.id, data)
      : await supplyService.create(data as any)
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Input label="Supply Name *" error={errors.name?.message} {...register('name')} />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Category *" options={CATEGORY_OPTIONS} error={errors.category?.message} {...register('category')} />
        <Input label="Unit *" placeholder="e.g. pcs, kg, liters" error={errors.unit?.message} {...register('unit')} />
      </div>
      <Textarea label="Description" {...register('description')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{supply ? 'Update' : 'Add'} Supply</Button>
      </div>
    </form>
  )
}

function TransactionForm({ supplies, centers, onSave, onClose }: {
  supplies: SupplyItem[]
  centers: any[]
  onSave: () => void
  onClose: () => void
}) {
  const [serverError, setServerError] = useState('')
  const { user } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<InventoryTxInput>({
    resolver: zodResolver(inventoryTxSchema) as any,
    defaultValues: { transaction_type: 'incoming' },
  })

  const onSubmit = async (data: InventoryTxInput) => {
    setServerError('')
    const { error } = await inventoryService.recordTransaction({
      center_id: data.center_id,
      supply_id: data.supply_id,
      transaction_type: data.transaction_type,
      quantity: data.quantity,
      notes: data.notes ?? null,
      recorded_by: user!.id,
    })
    if (error) { setServerError(error.message); return }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}
      <Select label="Evacuation Center *" options={centers.map(c => ({ value: c.id, label: c.name }))} placeholder="Select center" error={errors.center_id?.message} {...register('center_id')} />
      <Select label="Supply Item *" options={supplies.map(s => ({ value: s.id, label: `${s.name} (${s.unit})` }))} placeholder="Select supply" error={errors.supply_id?.message} {...register('supply_id')} />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Type *" options={[{ value: 'incoming', label: 'Incoming (Add Stock)' }, { value: 'outgoing', label: 'Outgoing (Distribute)' }]} error={errors.transaction_type?.message} {...register('transaction_type')} />
        <Input label="Quantity *" type="number" error={errors.quantity?.message} {...register('quantity')} />
      </div>
      <Textarea label="Notes" {...register('notes')} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>Record Transaction</Button>
      </div>
    </form>
  )
}

export default function InventoryPage() {
  const [showSupplyForm, setShowSupplyForm] = useState(false)
  const [showTxForm, setShowTxForm] = useState(false)
  const [editingSupply, setEditingSupply] = useState<SupplyItem | null>(null)
  const [deletingSupply, setDeletingSupply] = useState<SupplyItem | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { data: supplies, loading, error, refetch } = useData(() => supplyService.getAll())
  const { data: centers } = useData(() => centerService.getAll())

  const handleDelete = async () => {
    if (!deletingSupply) return
    setDeleteLoading(true)
    await supplyService.delete(deletingSupply.id)
    setDeleteLoading(false)
    setDeletingSupply(null)
    refetch()
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-[#172B3A]">Relief Inventory</h1>
            <p className="text-[#64748B] text-sm">{supplies?.length || 0} supply types</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" icon={<ArrowDown className="w-4 h-4" />} onClick={() => setShowTxForm(true)}>Record Transaction</Button>
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setEditingSupply(null); setShowSupplyForm(true) }}>Add Supply</Button>
          </div>
        </div>

        {loading ? <SectionLoader /> : error ? <ErrorState message={error} onRetry={refetch} /> : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Supply Name</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-[#64748B]">Unit</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(supplies || []).map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-[#172B3A]">{s.name}</td>
                    <td className="px-4 py-3 text-[#64748B]">{formatLabel(s.category)}</td>
                    <td className="px-4 py-3 text-[#64748B]">{s.unit}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditingSupply(s); setShowSupplyForm(true) }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => setDeletingSupply(s)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!supplies || supplies.length === 0) && <EmptyState message="No supply items added." />}
          </div>
        )}
      </div>

      <Modal isOpen={showSupplyForm} onClose={() => setShowSupplyForm(false)} title={editingSupply ? 'Edit Supply' : 'Add Supply Item'}>
        <SupplyForm supply={editingSupply} onSave={() => { setShowSupplyForm(false); refetch() }} onClose={() => setShowSupplyForm(false)} />
      </Modal>

      <Modal isOpen={showTxForm} onClose={() => setShowTxForm(false)} title="Record Inventory Transaction" size="lg">
        <TransactionForm supplies={supplies || []} centers={centers || []} onSave={() => setShowTxForm(false)} onClose={() => setShowTxForm(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deletingSupply} onClose={() => setDeletingSupply(null)} onConfirm={handleDelete} loading={deleteLoading} title="Delete Supply" message={`Delete "${deletingSupply?.name}"?`} />
    </AdminLayout>
  )
}

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, ArrowUpDown, Trash2 } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useToast } from '../../contexts/ToastContext';
import {
  createInventoryTransaction,
  createSupplyItem,
  deleteSupplyItem,
  getCenterSupplyStatus,
  getEvacuationCenters,
  getInventoryTransactions,
  getSupplyItems,
} from '../../services/supabase/dataService';
import type {
  CenterSupplyStatus,
  EvacuationCenter,
  InventoryTransaction,
  SupplyItem,
} from '../../types/models';
import { AVAILABILITY, SUPPLY_CATEGORIES, TRANSACTION_TYPES, labelOf, optionOf } from '../../utils/constants';
import { formatRelative } from '../../utils/format';

const itemSchema = z.object({
  name: z.string().min(2, 'Enter item name'),
  category: z.enum(['food_packs', 'drinking_water', 'hygiene_kits', 'medicines', 'blankets', 'emergency_supplies']),
  unit: z.string().min(1, 'Enter unit'),
  low_stock_threshold: z.coerce.number().int().min(0),
});

const txSchema = z.object({
  center_id: z.string().uuid('Select an evacuation center'),
  item_id: z.string().uuid('Select a supply item'),
  transaction_type: z.enum(['stock_in', 'stock_out', 'adjustment']),
  quantity: z.coerce.number().int().positive('Quantity must be > 0'),
  notes: z.string().optional(),
});

export function ReliefResourcesPage() {
  const { success, error: toastError } = useToast();
  const [tab, setTab] = useState<'inventory' | 'items' | 'transactions'>('inventory');
  const [inventory, setInventory] = useState<CenterSupplyStatus[]>([]);
  const [items, setItems] = useState<SupplyItem[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [centers, setCenters] = useState<EvacuationCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<SupplyItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const itemForm = useForm<z.infer<typeof itemSchema>>({
    resolver: zodResolver(itemSchema),
    defaultValues: { category: 'food_packs', unit: 'packs', low_stock_threshold: 20 },
  });

  const txForm = useForm<z.infer<typeof txSchema>>({
    resolver: zodResolver(txSchema),
    defaultValues: { transaction_type: 'stock_in', quantity: 10 },
  });

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [invRes, itms, txs, cenRes] = await Promise.all([
        getCenterSupplyStatus(),
        getSupplyItems(),
        getInventoryTransactions(),
        getEvacuationCenters(),
      ]);
      setInventory(invRes.data);
      setIsStale(invRes.isStale);
      setCachedAt(invRes.cachedAt);
      setItems(itms);
      setTransactions(txs);
      setCenters(cenRes.data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load relief resources.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onAddItem = async (values: z.infer<typeof itemSchema>) => {
    try {
      await createSupplyItem(values);
      success('Supply item added', `${values.name} added to catalog.`);
      itemForm.reset();
      setItemModalOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to add supply item.');
    }
  };

  const onRecordTx = async (values: z.infer<typeof txSchema>) => {
    try {
      await createInventoryTransaction({
        ...values,
        notes: values.notes?.trim() || null,
      });
      success('Inventory updated', 'Transaction recorded and stock levels updated.');
      txForm.reset({ transaction_type: 'stock_in', quantity: 10 });
      setTxModalOpen(false);
      await load();
    } catch (e) {
      toastError('Transaction failed', e instanceof Error ? e.message : 'Unable to record transaction.');
    }
  };

  const onDeleteItem = async () => {
    if (!deletingItem) return;
    setDeleteBusy(true);
    try {
      await deleteSupplyItem(deletingItem.id);
      success('Supply item removed', `${deletingItem.name} deleted.`);
      setDeletingItem(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Item may be referenced by inventory records.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Relief Resources"
        subtitle="Track relief supply catalog, evacuation center inventory, and stock transactions."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setTxModalOpen(true)} leftIcon={<ArrowUpDown className="h-4 w-4" />}>
              Record Stock Movement
            </Button>
            <Button onClick={() => setItemModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Add Supply Item
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-2">
        {[
          { id: 'inventory', label: `Center Inventory (${inventory.length})` },
          { id: 'items', label: `Supply Catalog (${items.length})` },
          { id: 'transactions', label: `Transactions (${transactions.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-[8px] px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
              tab === t.id ? 'bg-navy text-white' : 'bg-surface text-ink border border-line hover:bg-bg'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : tab === 'inventory' ? (
        inventory.length === 0 ? (
          <EmptyState
            title="No center inventory yet"
            description="Record a stock-in transaction to assign supplies to an evacuation center."
            action={
              <Button onClick={() => setTxModalOpen(true)} leftIcon={<ArrowUpDown className="h-4 w-4" />}>
                Record Stock Movement
              </Button>
            }
          />
        ) : (
          <div className="card overflow-x-auto shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Evacuation Center</th>
                  <th className="px-4 py-3">Supply Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {inventory.map((row) => (
                  <tr key={`${row.center_id}-${row.item_id}`} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-semibold text-ink">{row.center_name}</td>
                    <td className="px-4 py-3 text-ink">{row.item_name}</td>
                    <td className="px-4 py-3 text-muted">{labelOf(SUPPLY_CATEGORIES, row.category)}</td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {row.quantity} {row.unit}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={optionOf(AVAILABILITY, row.supply_status)?.tone}>
                        {labelOf(AVAILABILITY, row.supply_status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatRelative(row.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : tab === 'items' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="card flex items-start justify-between gap-2 p-4 shadow-[var(--shadow-card)]">
              <div>
                <Badge tone="relief">{labelOf(SUPPLY_CATEGORIES, item.category)}</Badge>
                <h3 className="mt-2 text-[15px] font-semibold text-ink">{item.name}</h3>
                <p className="mt-0.5 text-[12px] text-muted">
                  Unit: {item.unit} · Low-stock alert at ≤ {item.low_stock_threshold}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setDeletingItem(item)} aria-label={`Delete ${item.name}`}>
                <Trash2 className="h-3.5 w-3.5 text-emergency" />
              </Button>
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState title="No inventory transactions" description="Stock-in, stock-out, and adjustment logs will appear here." />
      ) : (
        <div className="card overflow-x-auto shadow-[var(--shadow-card)]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Center</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-3 text-muted">{formatRelative(tx.created_at)}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{tx.center?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-ink">{tx.item?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={optionOf(TRANSACTION_TYPES, tx.transaction_type)?.tone}>
                      {labelOf(TRANSACTION_TYPES, tx.transaction_type)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">
                    {tx.quantity} {tx.item?.unit ?? ''}
                  </td>
                  <td className="px-4 py-3 text-muted">{tx.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Supply Item Modal */}
      <Modal open={itemModalOpen} onClose={() => setItemModalOpen(false)} title="Add Supply Item">
        <form onSubmit={itemForm.handleSubmit(onAddItem)} className="flex flex-col gap-3.5" noValidate>
          <Field label="Item name" error={itemForm.formState.errors.name?.message} required>
            <Input placeholder="e.g., Family food pack" {...itemForm.register('name')} />
          </Field>
          <Field label="Category" required>
            <Select {...itemForm.register('category')}>
              {SUPPLY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Unit" error={itemForm.formState.errors.unit?.message} required>
              <Input placeholder="packs, bottles, kits" {...itemForm.register('unit')} />
            </Field>
            <Field label="Low-stock threshold" error={itemForm.formState.errors.low_stock_threshold?.message} required>
              <Input type="number" min={0} {...itemForm.register('low_stock_threshold')} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setItemModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={itemForm.formState.isSubmitting}>
              Save item
            </Button>
          </div>
        </form>
      </Modal>

      {/* Stock Movement Modal */}
      <Modal
        open={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        title="Record Stock Movement"
        subtitle="Automatically updates center inventory via database trigger."
      >
        <form onSubmit={txForm.handleSubmit(onRecordTx)} className="flex flex-col gap-3.5" noValidate>
          <Field label="Evacuation center" error={txForm.formState.errors.center_id?.message} required>
            <Select {...txForm.register('center_id')}>
              <option value="">Select evacuation center</option>
              {centers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Supply item" error={txForm.formState.errors.item_id?.message} required>
            <Select {...txForm.register('item_id')}>
              <option value="">Select supply item</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.unit})
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Transaction type" required>
              <Select {...txForm.register('transaction_type')}>
                {TRANSACTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Quantity" error={txForm.formState.errors.quantity?.message} required>
              <Input type="number" min={1} {...txForm.register('quantity')} />
            </Field>
          </div>
          <Field label="Notes">
            <Textarea placeholder="Optional delivery or distribution reference" {...txForm.register('notes')} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setTxModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={txForm.formState.isSubmitting}>
              Record transaction
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={onDeleteItem}
        loading={deleteBusy}
        title="Delete supply item?"
        description={`Remove "${deletingItem?.name}" from the supply catalog?`}
      />
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Pagination, Skeleton } from '../../components/ui/Feedback';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  createStore,
  deleteStore,
  getStores,
  getSupplyItems,
  updateStore,
} from '../../services/supabase/dataService';
import type { Availability, Store, SupplyItem } from '../../types/models';
import { MATI_CENTER, OPERATING_STATUS, STORE_CATEGORIES, labelOf, optionOf } from '../../utils/constants';
import { formatRelative } from '../../utils/format';

const schema = z.object({
  name: z.string().min(2, 'Enter location name').max(150),
  category: z.enum([
    'grocery',
    'public_market',
    'sari_sari_store',
    'food_supplier',
    'water_refilling_station',
    'drinking_water_supplier',
  ]),
  barangay_id: z.coerce.number().int().positive(),
  address: z.string().min(3, 'Enter address'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  contact_number: z.string().optional(),
  operating_status: z.enum(['open', 'limited', 'closed']),
  is_sample: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;
const PAGE_SIZE = 10;

export function FoodWaterPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<Store[]>([]);
  const [supplyItems, setSupplyItems] = useState<SupplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<Record<string, Availability>>({});
  const [deleting, setDeleting] = useState<Store | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const lat = watch('latitude');
  const lng = watch('longitude');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [sRes, items] = await Promise.all([getStores(), getSupplyItems().catch(() => [])]);
      setRows(sRes.data);
      setIsStale(sRes.isStale);
      setCachedAt(sRes.cachedAt);
      setSupplyItems(items);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load food & water locations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (categoryFilter && r.category !== categoryFilter) return false;
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.name} ${r.address} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, categoryFilter, barangayFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditing(null);
    setSelectedProducts({});
    reset({
      name: '',
      category: 'grocery',
      barangay_id: barangays[0]?.id ?? 1,
      address: '',
      latitude: MATI_CENTER[0],
      longitude: MATI_CENTER[1],
      contact_number: '',
      operating_status: 'open',
      is_sample: false,
    });
    setFormOpen(true);
  };

  const openEdit = (s: Store) => {
    setEditing(s);
    const map: Record<string, Availability> = {};
    s.store_products?.forEach((p) => {
      map[p.item_id] = p.availability;
    });
    setSelectedProducts(map);
    reset({
      name: s.name,
      category: s.category,
      barangay_id: s.barangay_id,
      address: s.address,
      latitude: s.latitude,
      longitude: s.longitude,
      contact_number: s.contact_number ?? '',
      operating_status: s.operating_status,
      is_sample: s.is_sample,
    });
    setFormOpen(true);
  };

  const toggleProduct = (itemId: string) => {
    setSelectedProducts((prev) => {
      const next = { ...prev };
      if (next[itemId]) delete next[itemId];
      else next[itemId] = 'available';
      return next;
    });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        ...values,
        contact_number: values.contact_number?.trim() || null,
        is_sample: Boolean(values.is_sample),
      };
      const products = Object.entries(selectedProducts).map(([item_id, availability]) => ({ item_id, availability }));
      if (editing) {
        await updateStore(editing.id, payload, products);
        success('Location updated', `${values.name} has been saved.`);
      } else {
        await createStore(payload, products);
        success('Location added', `${values.name} is now listed.`);
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to save location.');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteStore(deleting.id);
      success('Location deleted', `${deleting.name} has been removed.`);
      setDeleting(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete location.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Food & Water Locations"
        subtitle="Manage groceries, public markets, sari-sari stores, food suppliers, and drinking water stations."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add Location
          </Button>
        }
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search stores or water stations"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Categories</option>
            {STORE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => {
              setBarangayFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Barangays</option>
            {barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No locations found"
          description="Add a food or drinking water location or adjust your filters."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Location
            </Button>
          }
        />
      ) : (
        <>
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {paged.map((s) => (
                  <tr key={s.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-semibold text-ink">
                      <div>{s.name}</div>
                      <div className="text-[11px] font-normal text-muted">{s.address}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">{labelOf(STORE_CATEGORIES, s.category)}</td>
                    <td className="px-4 py-3 text-muted">{s.barangay?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={optionOf(OPERATING_STATUS, s.operating_status)?.tone}>
                        {labelOf(OPERATING_STATUS, s.operating_status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatRelative(s.updated_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(s)} aria-label={`Delete ${s.name}`}>
                          <Trash2 className="h-3.5 w-3.5 text-emergency" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {paged.map((s) => (
              <div key={s.id} className="card flex flex-col gap-2 p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={optionOf(OPERATING_STATUS, s.operating_status)?.tone}>
                    {labelOf(OPERATING_STATUS, s.operating_status)}
                  </Badge>
                  <span className="text-[11px] text-muted">{labelOf(STORE_CATEGORIES, s.category)}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-ink">{s.name}</h3>
                <p className="text-[12px] text-muted">
                  {s.barangay?.name} · {s.address}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(s)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(s)}>
                    <Trash2 className="h-3.5 w-3.5 text-emergency" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
        </>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Location' : 'Add Location'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Location name" error={errors.name?.message} required>
              <Input placeholder="Enter store or station name" hasError={Boolean(errors.name)} {...register('name')} />
            </Field>
            <Field label="Category" error={errors.category?.message} required>
              <Select {...register('category')}>
                {STORE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Barangay" error={errors.barangay_id?.message} required>
              <Select {...register('barangay_id')}>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Operating status" error={errors.operating_status?.message} required>
              <Select {...register('operating_status')}>
                {OPERATING_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Address" error={errors.address?.message} required>
              <Input placeholder="Street or landmark" hasError={Boolean(errors.address)} {...register('address')} />
            </Field>
            <Field label="Contact number">
              <Input placeholder="Optional contact number" {...register('contact_number')} />
            </Field>
          </div>

          {supplyItems.length > 0 && (
            <div className="rounded-[10px] border border-line bg-bg/60 p-3">
              <p className="mb-2 text-[12px] font-semibold text-ink">Available products (optional)</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {supplyItems.map((item) => {
                  const checked = Boolean(selectedProducts[item.id]);
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded-[8px] bg-surface px-2.5 py-1.5 text-[12px]">
                      <label className="flex cursor-pointer items-center gap-2 truncate">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProduct(item.id)}
                          className="h-3.5 w-3.5 accent-navy"
                        />
                        <span className="truncate text-ink">{item.name}</span>
                      </label>
                      {checked && (
                        <select
                          value={selectedProducts[item.id]}
                          onChange={(e) =>
                            setSelectedProducts((p) => ({ ...p, [item.id]: e.target.value as Availability }))
                          }
                          className="rounded border border-line bg-field px-1.5 py-0.5 text-[11px]"
                        >
                          <option value="available">Available</option>
                          <option value="limited">Limited</option>
                          <option value="out_of_stock">Out</option>
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude" error={errors.latitude?.message} required>
              <Input type="number" step="any" {...register('latitude')} />
            </Field>
            <Field label="Longitude" error={errors.longitude?.message} required>
              <Input type="number" step="any" {...register('longitude')} />
            </Field>
          </div>

          <LocationPickerMap
            latitude={Number.isFinite(Number(lat)) ? Number(lat) : MATI_CENTER[0]}
            longitude={Number.isFinite(Number(lng)) ? Number(lng) : MATI_CENTER[1]}
            onChange={(nextLat, nextLng) => {
              setValue('latitude', nextLat, { shouldValidate: true });
              setValue('longitude', nextLng, { shouldValidate: true });
            }}
          />

          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" className="h-4 w-4 rounded accent-navy" {...register('is_sample')} />
            <span>Mark as sample / illustrative data</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete location?"
        description={`Remove "${deleting?.name}" from Food & Water Locations?`}
      />
    </div>
  );
}

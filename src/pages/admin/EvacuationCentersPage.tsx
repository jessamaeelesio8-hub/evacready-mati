import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Map as MapIcon, ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Pagination, ProgressBar, Skeleton } from '../../components/ui/Feedback';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  createEvacuationCenter,
  deleteEvacuationCenter,
  getEvacuationCenters,
  updateEvacuationCenter,
} from '../../services/supabase/dataService';
import type { EvacuationCenter } from '../../types/models';
import { CENTER_STATUS, MATI_CENTER, labelOf, optionOf } from '../../utils/constants';
import { formatRelative, occupancyPercent } from '../../utils/format';

const schema = z
  .object({
    name: z.string().min(3, 'Enter center name').max(150),
    barangay_id: z.coerce.number().int().positive('Select a barangay'),
    address: z.string().min(3, 'Enter address'),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    capacity: z.coerce.number().int().positive('Capacity must be > 0'),
    current_occupancy: z.coerce.number().int().min(0, 'Occupancy cannot be negative'),
    status: z.enum(['available', 'nearly_full', 'full', 'temporarily_closed']),
    contact_number: z.string().optional(),
    is_sample: z.boolean().optional(),
  })
  .refine((d) => d.current_occupancy <= d.capacity, {
    message: 'Current occupancy cannot exceed capacity',
    path: ['current_occupancy'],
  });

type FormValues = z.infer<typeof schema>;

const PAGE_SIZE = 10;

export function EvacuationCentersPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<EvacuationCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EvacuationCenter | null>(null);
  const [viewing, setViewing] = useState<EvacuationCenter | null>(null);
  const [deleting, setDeleting] = useState<EvacuationCenter | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      latitude: MATI_CENTER[0],
      longitude: MATI_CENTER[1],
      capacity: 100,
      current_occupancy: 0,
      status: 'available',
      is_sample: false,
    },
  });

  const lat = watch('latitude');
  const lng = watch('longitude');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getEvacuationCenters();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load evacuation centers.');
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
      if (statusFilter && r.status !== statusFilter) return false;
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.name} ${r.address} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, statusFilter, barangayFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: '',
      barangay_id: barangays[0]?.id ?? 1,
      address: '',
      latitude: MATI_CENTER[0],
      longitude: MATI_CENTER[1],
      capacity: 100,
      current_occupancy: 0,
      status: 'available',
      contact_number: '',
      is_sample: false,
    });
    setFormOpen(true);
  };

  const openEdit = (c: EvacuationCenter) => {
    setEditing(c);
    reset({
      name: c.name,
      barangay_id: c.barangay_id,
      address: c.address,
      latitude: c.latitude,
      longitude: c.longitude,
      capacity: c.capacity,
      current_occupancy: c.current_occupancy,
      status: c.status,
      contact_number: c.contact_number ?? '',
      is_sample: c.is_sample,
    });
    setViewing(null);
    setFormOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        ...values,
        contact_number: values.contact_number?.trim() || null,
        is_sample: Boolean(values.is_sample),
      };
      if (editing) {
        await updateEvacuationCenter(editing.id, payload);
        success('Center updated', `${values.name} has been saved.`);
      } else {
        await createEvacuationCenter(payload);
        success('Center added', `${values.name} is now listed.`);
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to save evacuation center.');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteEvacuationCenter(deleting.id);
      success('Center deleted', `${deleting.name} has been removed.`);
      setDeleting(null);
      setViewing(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete center.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Evacuation Centers"
        subtitle="Shelter capacity, occupancy, and availability across Mati City."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add Center
          </Button>
        }
      />

      {/* Search & Filters */}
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
            placeholder="Search records"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by availability"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Statuses</option>
            {CENTER_STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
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
          <Link to="/admin/map">
            <Button variant="secondary" leftIcon={<MapIcon className="h-4 w-4" />}>
              Map view
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No evacuation centers found"
          description="Add an evacuation center or clear your active filters."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Center
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Center name</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3">Occupancy</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {paged.map((c) => {
                  const pct = occupancyPercent(c.current_occupancy, c.capacity);
                  const st = optionOf(CENTER_STATUS, c.status);
                  return (
                    <tr key={c.id} className="hover:bg-bg/40">
                      <td className="px-4 py-3 font-semibold text-ink">
                        <div>{c.name}</div>
                        {c.is_sample && <span className="text-[11px] font-normal text-muted">Sample data</span>}
                      </td>
                      <td className="px-4 py-3 text-muted">{c.barangay?.name ?? '—'}</td>
                      <td className="px-4 py-3 min-w-[180px]">
                        <div className="text-[12px] text-muted mb-1">
                          {c.current_occupancy} / {c.capacity} · {c.available_slots} slots
                        </div>
                        <ProgressBar value={pct} tone={pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : 'success'} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={st?.tone}>{st?.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatRelative(c.updated_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button variant="secondary" size="sm" onClick={() => setViewing(c)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                            View
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}>
                            <Trash2 className="h-3.5 w-3.5 text-emergency" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards (matches evac-375.png) */}
          <div className="flex flex-col gap-3 md:hidden">
            {paged.map((c) => {
              const pct = occupancyPercent(c.current_occupancy, c.capacity);
              const st = optionOf(CENTER_STATUS, c.status);
              return (
                <div key={c.id} className="card flex flex-col gap-2.5 p-4 shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={st?.tone}>{st?.label}</Badge>
                    {c.is_sample && <Badge tone="navy">Sample</Badge>}
                  </div>
                  <h3 className="text-[16px] font-semibold text-ink">{c.name}</h3>
                  <div className="flex flex-col gap-0.5 text-[13px] text-muted">
                    <span>Barangay: {c.barangay?.name ?? '—'}</span>
                    <span>
                      Occupancy: {c.current_occupancy} / {c.capacity} · {c.available_slots} slots
                    </span>
                    <span>Last updated: {formatRelative(c.updated_at)}</span>
                  </div>
                  <ProgressBar value={pct} tone={pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : 'success'} />
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setViewing(c)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                      View details
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(c)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleting(c)}>
                      <Trash2 className="h-3.5 w-3.5 text-emergency" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Center' : 'Add Center'}
        subtitle="Enter evacuation center capacity, status, and Mati City coordinates."
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Center name" error={errors.name?.message} required>
              <Input placeholder="Enter center name" hasError={Boolean(errors.name)} {...register('name')} />
            </Field>
            <Field label="Barangay" error={errors.barangay_id?.message} required>
              <Select hasError={Boolean(errors.barangay_id)} {...register('barangay_id')}>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Address" error={errors.address?.message} required>
              <Input placeholder="Enter street or landmark" hasError={Boolean(errors.address)} {...register('address')} />
            </Field>
            <Field label="Status" error={errors.status?.message} required>
              <Select {...register('status')}>
                {CENTER_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Capacity" error={errors.capacity?.message} required>
              <Input type="number" min={1} hasError={Boolean(errors.capacity)} {...register('capacity')} />
            </Field>
            <Field label="Current occupancy" error={errors.current_occupancy?.message} required>
              <Input type="number" min={0} hasError={Boolean(errors.current_occupancy)} {...register('current_occupancy')} />
            </Field>
            <Field label="Contact number" error={errors.contact_number?.message}>
              <Input placeholder="Optional contact number" {...register('contact_number')} />
            </Field>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink">
                <input type="checkbox" className="h-4 w-4 rounded accent-navy" {...register('is_sample')} />
                <span>Mark as sample / illustrative data</span>
              </label>
            </div>
          </div>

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

      {/* Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? 'Center Details'}
        subtitle={viewing ? `${viewing.barangay?.name ?? 'Mati City'} · Updated ${formatRelative(viewing.updated_at)}` : undefined}
        footer={
          viewing && (
            <>
              <Button variant="secondary" onClick={() => openEdit(viewing)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                Edit
              </Button>
              <Button variant="danger" onClick={() => setDeleting(viewing)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                Delete
              </Button>
            </>
          )
        }
      >
        {viewing && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex items-center gap-2">
              <Badge tone={optionOf(CENTER_STATUS, viewing.status)?.tone}>{labelOf(CENTER_STATUS, viewing.status)}</Badge>
              {viewing.is_sample && <Badge tone="navy">Sample data</Badge>}
            </div>
            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase text-muted">Barangay</dt>
                <dd className="text-ink">{viewing.barangay?.name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-muted">Address</dt>
                <dd className="text-ink">{viewing.address}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-muted">Occupancy</dt>
                <dd className="text-ink">
                  {viewing.current_occupancy} / {viewing.capacity} ({viewing.available_slots} slots available)
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-muted">Contact</dt>
                <dd className="text-ink">{viewing.contact_number || 'Not provided'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase text-muted">Coordinates</dt>
                <dd className="font-mono text-[12px] text-ink">
                  {viewing.latitude.toFixed(5)}, {viewing.longitude.toFixed(5)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete evacuation center?"
        description={`Are you sure you want to permanently remove "${deleting?.name}"? Associated center inventory and updates will also be deleted.`}
      />
    </div>
  );
}

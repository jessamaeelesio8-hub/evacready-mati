import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Pagination, Skeleton } from '../../components/ui/Feedback';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  createAffectedArea,
  deleteAffectedArea,
  getAffectedAreas,
  getDisasterEvents,
  updateAffectedArea,
} from '../../services/supabase/dataService';
import type { AffectedArea, DisasterEvent } from '../../types/models';
import { HAZARD_TYPES, MATI_CENTER, SEVERITY, VERIFICATION, labelOf, optionOf } from '../../utils/constants';
import { formatDate, toDateInput } from '../../utils/format';

const schema = z.object({
  name: z.string().min(3, 'Enter area name'),
  barangay_id: z.coerce.number().int().positive(),
  event_id: z.string().optional(),
  hazard_type: z.enum(['flooding', 'landslide', 'road_damage', 'strong_winds', 'storm_surge', 'other']),
  severity: z.enum(['high', 'moderate', 'low']),
  description: z.string().optional(),
  date_reported: z.string().min(1, 'Select date'),
  verification_status: z.enum(['verified', 'unverified']),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  is_sample: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;
const PAGE_SIZE = 10;

export function AffectedAreasPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<AffectedArea[]>([]);
  const [events, setEvents] = useState<DisasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [hazardFilter, setHazardFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AffectedArea | null>(null);
  const [deleting, setDeleting] = useState<AffectedArea | null>(null);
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
      const [aRes, eRes] = await Promise.all([getAffectedAreas(), getDisasterEvents()]);
      setRows(aRes.data);
      setIsStale(aRes.isStale);
      setCachedAt(aRes.cachedAt);
      setEvents(eRes.data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load affected areas.');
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
      if (hazardFilter && r.hazard_type !== hazardFilter) return false;
      if (severityFilter && r.severity !== severityFilter) return false;
      if (q && !`${r.name} ${r.description ?? ''} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, hazardFilter, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: '',
      barangay_id: barangays[0]?.id ?? 1,
      event_id: '',
      hazard_type: 'flooding',
      severity: 'moderate',
      description: '',
      date_reported: new Date().toISOString().slice(0, 10),
      verification_status: 'unverified',
      latitude: MATI_CENTER[0],
      longitude: MATI_CENTER[1],
      is_sample: false,
    });
    setFormOpen(true);
  };

  const openEdit = (a: AffectedArea) => {
    setEditing(a);
    reset({
      name: a.name,
      barangay_id: a.barangay_id,
      event_id: a.event_id ?? '',
      hazard_type: a.hazard_type,
      severity: a.severity,
      description: a.description ?? '',
      date_reported: toDateInput(a.date_reported),
      verification_status: a.verification_status,
      latitude: a.latitude,
      longitude: a.longitude,
      is_sample: a.is_sample,
    });
    setFormOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        name: values.name,
        barangay_id: values.barangay_id,
        event_id: values.event_id || null,
        hazard_type: values.hazard_type,
        severity: values.severity,
        description: values.description?.trim() || null,
        date_reported: values.date_reported,
        verification_status: values.verification_status,
        latitude: values.latitude,
        longitude: values.longitude,
        boundary: editing?.boundary ?? null,
        image_paths: editing?.image_paths ?? [],
        is_sample: Boolean(values.is_sample),
      };
      if (editing) {
        await updateAffectedArea(editing.id, payload);
        success('Affected area updated', `${values.name} has been saved.`);
      } else {
        await createAffectedArea(payload);
        success('Affected area added', `${values.name} is now mapped.`);
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to save affected area.');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteAffectedArea(deleting.id);
      success('Affected area deleted', `${deleting.name} has been removed.`);
      setDeleting(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete affected area.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Affected Areas"
        subtitle="Track flooding, landslides, road damage, storm surge, and other hazard zones."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add Area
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
            placeholder="Search affected areas"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by hazard"
            value={hazardFilter}
            onChange={(e) => {
              setHazardFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Hazards</option>
            {HAZARD_TYPES.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Severities</option>
            {SEVERITY.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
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
          title="No affected areas recorded"
          description="Add a reported hazard zone or clear your active filters."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Area
            </Button>
          }
        />
      ) : (
        <>
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Hazard</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Date reported</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {paged.map((a) => (
                  <tr key={a.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-semibold text-ink">
                      <div>{a.name}</div>
                      <div className="text-[11px] font-normal text-muted">{a.barangay?.name}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">{labelOf(HAZARD_TYPES, a.hazard_type)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={optionOf(SEVERITY, a.severity)?.tone}>{labelOf(SEVERITY, a.severity)}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={optionOf(VERIFICATION, a.verification_status)?.tone}>
                        {labelOf(VERIFICATION, a.verification_status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(a.date_reported)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(a)} aria-label={`Edit ${a.name}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(a)} aria-label={`Delete ${a.name}`}>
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
            {paged.map((a) => (
              <div key={a.id} className="card flex flex-col gap-2 p-4 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={optionOf(SEVERITY, a.severity)?.tone}>{labelOf(SEVERITY, a.severity)}</Badge>
                  <Badge tone={optionOf(VERIFICATION, a.verification_status)?.tone}>
                    {labelOf(VERIFICATION, a.verification_status)}
                  </Badge>
                </div>
                <h3 className="text-[15px] font-semibold text-ink">{a.name}</h3>
                <p className="text-[12px] text-muted">
                  {labelOf(HAZARD_TYPES, a.hazard_type)} · {a.barangay?.name} · {formatDate(a.date_reported)}
                </p>
                {a.description && <p className="text-[13px] text-ink">{a.description}</p>}
                <div className="mt-1 flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(a)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(a)}>
                    <Trash2 className="h-3.5 w-3.5 text-emergency" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
        </>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Affected Area' : 'Add Affected Area'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Area name" error={errors.name?.message} required>
              <Input placeholder="e.g., Low-lying zone" hasError={Boolean(errors.name)} {...register('name')} />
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
            <Field label="Hazard type" error={errors.hazard_type?.message} required>
              <Select {...register('hazard_type')}>
                {HAZARD_TYPES.map((h) => (
                  <option key={h.value} value={h.value}>
                    {h.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Severity" error={errors.severity?.message} required>
              <Select {...register('severity')}>
                {SEVERITY.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Verification status" error={errors.verification_status?.message} required>
              <Select {...register('verification_status')}>
                {VERIFICATION.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Date reported" error={errors.date_reported?.message} required>
              <Input type="date" {...register('date_reported')} />
            </Field>
            <Field label="Associated disaster event" className="sm:col-span-2">
              <Select {...register('event_id')}>
                <option value="">None</option>
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Description">
            <Textarea placeholder="Describe hazard conditions and safety notes" {...register('description')} />
          </Field>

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
        title="Delete affected area?"
        description={`Permanently remove "${deleting?.name}" from Affected Areas?`}
      />
    </div>
  );
}

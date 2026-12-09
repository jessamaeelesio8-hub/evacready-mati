import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  createDisasterEvent,
  deleteDisasterEvent,
  getDisasterEvents,
  updateDisasterEvent,
} from '../../services/supabase/dataService';
import type { DisasterEvent } from '../../types/models';
import { DISASTER_TYPES, EVENT_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatDate, toDateInput } from '../../utils/format';

const schema = z
  .object({
    name: z.string().min(3, 'Enter event name'),
    disaster_type: z.enum(['typhoon', 'flood', 'earthquake', 'landslide', 'storm_surge', 'tsunami', 'other']),
    description: z.string().optional(),
    start_date: z.string().min(1, 'Select start date'),
    end_date: z.string().optional(),
    status: z.enum(['active', 'monitoring', 'ended']),
    is_sample: z.boolean().optional(),
  })
  .refine((d) => !d.end_date || d.end_date >= d.start_date, {
    message: 'End date cannot be earlier than start date',
    path: ['end_date'],
  });

type FormValues = z.infer<typeof schema>;

export function DisasterEventsPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<DisasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DisasterEvent | null>(null);
  const [selectedBarangays, setSelectedBarangays] = useState<number[]>([]);
  const [deleting, setDeleting] = useState<DisasterEvent | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getDisasterEvents();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load disaster events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () => rows.filter((r) => !statusFilter || r.status === statusFilter),
    [rows, statusFilter],
  );

  const openCreate = () => {
    setEditing(null);
    setSelectedBarangays([]);
    reset({
      name: '',
      disaster_type: 'typhoon',
      description: '',
      start_date: new Date().toISOString().slice(0, 10),
      end_date: '',
      status: 'active',
      is_sample: false,
    });
    setFormOpen(true);
  };

  const openEdit = (ev: DisasterEvent) => {
    setEditing(ev);
    setSelectedBarangays(ev.event_barangays?.map((eb) => eb.barangay_id) ?? []);
    reset({
      name: ev.name,
      disaster_type: ev.disaster_type,
      description: ev.description ?? '',
      start_date: toDateInput(ev.start_date),
      end_date: toDateInput(ev.end_date),
      status: ev.status,
      is_sample: ev.is_sample,
    });
    setFormOpen(true);
  };

  const toggleBarangay = (id: number) => {
    setSelectedBarangays((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        name: values.name,
        disaster_type: values.disaster_type,
        description: values.description?.trim() || null,
        start_date: values.start_date,
        end_date: values.end_date || null,
        status: values.status,
        is_sample: Boolean(values.is_sample),
      };
      if (editing) {
        await updateDisasterEvent(editing.id, payload, selectedBarangays);
        success('Event updated', `${values.name} has been saved.`);
      } else {
        await createDisasterEvent(payload, selectedBarangays);
        success('Event created', `${values.name} is now tracked.`);
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to save event.');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteDisasterEvent(deleting.id);
      success('Event deleted', `${deleting.name} has been removed.`);
      setDeleting(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete event.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Disaster Events"
        subtitle="Manage active, monitoring, and past disaster events and their affected barangays."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add Event
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {[{ value: '', label: 'All Events' }, ...EVENT_STATUS].map((opt) => (
          <button
            key={opt.value || 'all'}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
              statusFilter === opt.value
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-surface text-ink hover:bg-bg'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No disaster events found"
          description="Record an active or past disaster event to link affected areas and barangays."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Event
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((ev) => {
            const st = optionOf(EVENT_STATUS, ev.status);
            return (
              <div key={ev.id} className="card flex flex-col justify-between gap-3 p-4 shadow-[var(--shadow-card)]">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge tone={st?.tone}>{st?.label}</Badge>
                      <Badge tone="navy">{labelOf(DISASTER_TYPES, ev.disaster_type)}</Badge>
                    </div>
                    <span className="text-[11px] text-muted">
                      {formatDate(ev.start_date)}
                      {ev.end_date ? ` – ${formatDate(ev.end_date)}` : ' – Present'}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-ink">{ev.name}</h3>
                  {ev.description && <p className="text-[13px] text-muted">{ev.description}</p>}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ev.event_barangays && ev.event_barangays.length > 0 ? (
                      ev.event_barangays.map((eb) => (
                        <span key={eb.barangay_id} className="rounded bg-bg px-2 py-0.5 text-[11px] text-ink">
                          {eb.barangay?.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-muted">No barangays tagged</span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted">
                    {ev.affected_areas?.length ?? 0} associated affected{' '}
                    {(ev.affected_areas?.length ?? 0) === 1 ? 'area' : 'areas'}
                  </p>
                </div>
                <div className="flex items-center gap-2 border-t border-line pt-3">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(ev)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(ev)}>
                    <Trash2 className="h-3.5 w-3.5 text-emergency" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Disaster Event' : 'Add Disaster Event'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Event name" error={errors.name?.message} required>
              <Input placeholder="e.g., Typhoon Advisory" hasError={Boolean(errors.name)} {...register('name')} />
            </Field>
            <Field label="Disaster type" required>
              <Select {...register('disaster_type')}>
                {DISASTER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Start date" error={errors.start_date?.message} required>
              <Input type="date" {...register('start_date')} />
            </Field>
            <Field label="End date" error={errors.end_date?.message}>
              <Input type="date" {...register('end_date')} />
            </Field>
            <Field label="Status" required>
              <Select {...register('status')}>
                {EVENT_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Description">
            <Textarea placeholder="Event summary and response notes" {...register('description')} />
          </Field>

          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">Affected barangays</p>
            <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto rounded-[8px] border border-line bg-bg/50 p-2.5 sm:grid-cols-3">
              {barangays.map((b) => (
                <label key={b.id} className="flex cursor-pointer items-center gap-1.5 text-[12px] text-ink">
                  <input
                    type="checkbox"
                    checked={selectedBarangays.includes(b.id)}
                    onChange={() => toggleBarangay(b.id)}
                    className="h-3.5 w-3.5 accent-navy"
                  />
                  <span className="truncate">{b.name}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" className="h-4 w-4 rounded accent-navy" {...register('is_sample')} />
            <span>Mark as sample / illustrative data</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save event
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete disaster event?"
        description={`Remove "${deleting?.name}"? Linked affected areas will remain but will no longer reference this event.`}
      />
    </div>
  );
}

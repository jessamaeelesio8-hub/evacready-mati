import { useCallback, useEffect, useState } from 'react';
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
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
  updateAnnouncement,
} from '../../services/supabase/dataService';
import type { Announcement } from '../../types/models';
import { ANNOUNCEMENT_CATEGORIES, PRIORITIES, PUBLICATION_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatDateTime, toDateTimeInput } from '../../utils/format';

const schema = z.object({
  title: z.string().min(5, 'Enter a title (min 5 characters)').max(150),
  body: z.string().min(10, 'Enter announcement content'),
  category: z.enum(['urgent_alert', 'evacuation_notice', 'weather_warning', 'relief_distribution', 'general_notice']),
  priority: z.enum(['urgent', 'high', 'normal']),
  barangay_id: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']),
  expires_at: z.string().optional(),
  is_sample: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export function AnnouncementsPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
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
      const res = await getAnnouncements();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    reset({
      title: '',
      body: '',
      category: 'general_notice',
      priority: 'normal',
      barangay_id: '',
      status: 'published',
      expires_at: '',
      is_sample: false,
    });
    setFormOpen(true);
  };

  const openEdit = (a: Announcement) => {
    setEditing(a);
    reset({
      title: a.title,
      body: a.body,
      category: a.category,
      priority: a.priority,
      barangay_id: a.barangay_id ? String(a.barangay_id) : '',
      status: a.status,
      expires_at: toDateTimeInput(a.expires_at),
      is_sample: a.is_sample,
    });
    setFormOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const published_at =
        values.status === 'published'
          ? editing?.published_at ?? new Date().toISOString()
          : editing?.published_at ?? null;
      const payload = {
        title: values.title,
        body: values.body,
        category: values.category,
        priority: values.priority,
        barangay_id: values.barangay_id ? Number(values.barangay_id) : null,
        status: values.status,
        published_at,
        expires_at: values.expires_at ? new Date(values.expires_at).toISOString() : null,
        is_sample: Boolean(values.is_sample),
      };
      if (editing) {
        await updateAnnouncement(editing.id, payload);
        success('Announcement updated', `${values.title} has been saved.`);
      } else {
        await createAnnouncement(payload);
        success('Announcement saved', values.status === 'published' ? 'Published to residents.' : 'Saved as draft.');
      }
      setFormOpen(false);
      await load();
    } catch (e) {
      toastError('Save failed', e instanceof Error ? e.message : 'Unable to save announcement.');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteAnnouncement(deleting.id);
      success('Announcement deleted', `"${deleting.title}" removed.`);
      setDeleting(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete announcement.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Announcements"
        subtitle="Publish urgent emergency alerts, evacuation notices, weather warnings, and relief schedules."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Publish Notice
          </Button>
        }
      />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Create an emergency alert or public notice for Mati City residents."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Publish Notice
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((a) => {
            const urgent = a.priority === 'urgent';
            return (
              <div
                key={a.id}
                className={`card flex flex-col gap-2.5 p-4 shadow-[var(--shadow-card)] ${
                  urgent ? 'border-l-4 border-l-emergency bg-tint-red/20' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={optionOf(PRIORITIES, a.priority)?.tone}>{labelOf(PRIORITIES, a.priority)}</Badge>
                    <Badge tone={optionOf(ANNOUNCEMENT_CATEGORIES, a.category)?.tone}>
                      {labelOf(ANNOUNCEMENT_CATEGORIES, a.category)}
                    </Badge>
                    <Badge tone={optionOf(PUBLICATION_STATUS, a.status)?.tone}>
                      {labelOf(PUBLICATION_STATUS, a.status)}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-muted">
                    {a.barangay?.name ?? 'City-wide'} · {formatDateTime(a.published_at ?? a.created_at)}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-ink">{a.title}</h3>
                <p className="text-[13px] leading-6 text-ink/90 whitespace-pre-line">{a.body}</p>
                <div className="flex items-center gap-2 pt-1">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(a)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(a)}>
                    <Trash2 className="h-3.5 w-3.5 text-emergency" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Announcement' : 'Publish Notice'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Title" error={errors.title?.message} required>
            <Input placeholder="Clear emergency headline" hasError={Boolean(errors.title)} {...register('title')} />
          </Field>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Category" required>
              <Select {...register('category')}>
                {ANNOUNCEMENT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority" required>
              <Select {...register('priority')}>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Affected barangay">
              <Select {...register('barangay_id')}>
                <option value="">City-wide (all barangays)</option>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Publication status" required>
              <Select {...register('status')}>
                {PUBLICATION_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Expiration date (optional)" className="sm:col-span-2">
              <Input type="datetime-local" {...register('expires_at')} />
            </Field>
          </div>

          <Field label="Description" error={errors.body?.message} required>
            <Textarea rows={4} placeholder="Detailed advisory and instructions" hasError={Boolean(errors.body)} {...register('body')} />
          </Field>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" className="h-4 w-4 rounded accent-navy" {...register('is_sample')} />
            <span>Mark as sample / illustrative data</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save notice
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete announcement?"
        description={`Remove "${deleting?.title}"?`}
      />
    </div>
  );
}

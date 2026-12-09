import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Upload, X } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { useAuth } from '../../contexts/AuthContext';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import { submitCommunityReport, uploadReportImage } from '../../services/supabase/dataService';
import { MATI_CENTER, REPORT_CATEGORIES } from '../../utils/constants';

const schema = z.object({
  category: z.enum(['flooding', 'landslide', 'road_damage', 'strong_winds', 'storm_surge', 'unsafe_area', 'other']),
  title: z.string().min(5, 'Enter a short title (min 5 characters)').max(120),
  description: z.string().min(10, 'Describe what happened (min 10 characters)').max(2000),
  barangay_id: z.coerce.number().int().positive('Select a barangay'),
});

type FormValues = z.infer<typeof schema>;

export function ReportIncidentPage() {
  const { user, profile } = useAuth();
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();

  const [lat, setLat] = useState<number | null>(MATI_CENTER[0]);
  const [lng, setLng] = useState<number | null>(MATI_CENTER[1]);
  const [file, setFile] = useState<File | null>(null);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: 'flooding',
      barangay_id: profile?.barangay_id ?? 1,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user) return;
    try {
      let image_path: string | null = null;
      if (file) {
        image_path = await uploadReportImage(user.id, file);
      }
      await submitCommunityReport({
        user_id: user.id,
        category: values.category,
        title: values.title.trim(),
        description: values.description.trim(),
        barangay_id: values.barangay_id,
        latitude: lat,
        longitude: lng,
        image_path,
      });
      success('Report submitted', 'Your incident report is now pending review by the response desk.');
      setSubmittedTitle(values.title);
      reset();
      setFile(null);
    } catch (e) {
      toastError('Submission failed', e instanceof Error ? e.message : 'Unable to submit report.');
    }
  };

  if (submittedTitle) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader eyebrow="COMMUNITY PREPAREDNESS / MATI CITY" title="Report Submitted" />
        <div className="card max-w-xl p-6 shadow-[var(--shadow-card)]">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tint-green text-success">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-ink">Thank you for helping keep Mati City informed</h2>
              <p className="mt-1 text-[13px] text-muted">
                Your report <strong>"{submittedTitle}"</strong> has been recorded with status{' '}
                <strong>Pending</strong>. Administrators will review and verify it.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/app/my-reports">
                  <Button>Track My Reports</Button>
                </Link>
                <Button variant="secondary" onClick={() => setSubmittedTitle(null)}>
                  Submit another report
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="Report an Incident"
        subtitle="Share what happened, where it happened, and an image if it is safe to take one."
      />

      <div className="card max-w-3xl p-5 shadow-[var(--shadow-card)] md:p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Report category" htmlFor="rep-cat" error={errors.category?.message} required>
              <Select id="rep-cat" {...register('category')}>
                {REPORT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Report title" htmlFor="rep-title" error={errors.title?.message} required>
              <Input
                id="rep-title"
                placeholder="e.g., Flooding along coastal road"
                hasError={Boolean(errors.title)}
                {...register('title')}
              />
            </Field>

            <Field label="Description" htmlFor="rep-desc" error={errors.description?.message} required className="sm:col-span-2">
              <Textarea
                id="rep-desc"
                rows={4}
                placeholder="Describe hazard conditions, water depth, road blockages, or safety concerns"
                hasError={Boolean(errors.description)}
                {...register('description')}
              />
            </Field>

            <Field label="Barangay" htmlFor="rep-brgy" error={errors.barangay_id?.message} required>
              <Select id="rep-brgy" {...register('barangay_id')}>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Image upload (optional)" hint="JPG, PNG, or WebP up to 5 MB">
              <div className="flex items-center gap-2">
                <label className="flex min-h-[40px] flex-1 cursor-pointer items-center gap-2 rounded-[8px] border border-line bg-field px-3 py-2 text-[13px] text-muted hover:bg-surface">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">{file ? file.name : 'Add an image · JPG or PNG'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                {file && (
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="rounded-[8px] border border-line p-2 text-muted hover:text-ink"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </Field>
          </div>

          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">Map location</p>
            <LocationPickerMap
              latitude={lat}
              longitude={lng}
              onChange={(nextLat, nextLng) => {
                setLat(nextLat);
                setLng(nextLng);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button type="submit" size="lg" loading={isSubmitting}>
              Submit report
            </Button>
            <Link to="/app/my-reports">
              <Button variant="secondary" size="lg">
                My Reports
              </Button>
            </Link>
          </div>

          <p className="text-[12px] font-medium text-emergency">
            If anyone is in immediate danger, contact official emergency services immediately.
          </p>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogOut } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select } from '../../components/ui/FormFields';
import { useAuth } from '../../contexts/AuthContext';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import { updateOwnProfile, updatePassword } from '../../services/auth/authService';
import { getMyActivityLogs } from '../../services/supabase/dataService';
import type { ActivityLog } from '../../types/models';
import { formatDateTime } from '../../utils/format';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Enter your full name').max(120),
  contact_number: z.string().max(20).optional(),
  barangay_id: z.string().optional(),
});

const passwordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export function ProfilePage() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const [myLogs, setMyLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (!user) return;
    getMyActivityLogs(user.id)
      .then(setMyLogs)
      .catch(() => {});
  }, [user]);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        full_name: profile.full_name,
        contact_number: profile.contact_number ?? '',
        barangay_id: profile.barangay_id ? String(profile.barangay_id) : '',
      });
    }
  }, [profile, profileForm]);

  const onSaveProfile = async (values: z.infer<typeof profileSchema>) => {
    if (!user) return;
    try {
      await updateOwnProfile(user.id, {
        full_name: values.full_name,
        contact_number: values.contact_number?.trim() || null,
        barangay_id: values.barangay_id ? Number(values.barangay_id) : null,
      });
      await refreshProfile();
      success('Profile updated', 'Your contact and barangay details were saved.');
    } catch (e) {
      toastError('Update failed', e instanceof Error ? e.message : 'Unable to save profile.');
    }
  };

  const onChangePassword = async (values: z.infer<typeof passwordSchema>) => {
    try {
      await updatePassword(values.password);
      passwordForm.reset();
      success('Password updated', 'Your password has been changed.');
    } catch (e) {
      toastError('Password change failed', e instanceof Error ? e.message : 'Unable to update password.');
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="ACCOUNT SETTINGS / MATI CITY"
        title="My Profile"
        subtitle="Manage your personal information, barangay, and password."
        actions={
          <Button variant="secondary" onClick={handleLogout} leftIcon={<LogOut className="h-4 w-4" />}>
            Logout
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5 shadow-[var(--shadow-card)]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-card-title text-ink">Profile information</h2>
              <p className="text-[12px] text-muted">{profile?.email ?? user?.email}</p>
            </div>
            <Badge tone="navy">{profile?.role === 'admin' ? 'ADMIN' : 'STANDARD USER'}</Badge>
          </div>

          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="flex flex-col gap-3.5" noValidate>
            <Field label="Full name" error={profileForm.formState.errors.full_name?.message} required>
              <Input {...profileForm.register('full_name')} />
            </Field>
            <Field label="Contact number" error={profileForm.formState.errors.contact_number?.message}>
              <Input type="tel" placeholder="09XX XXX XXXX" {...profileForm.register('contact_number')} />
            </Field>
            <Field label="Barangay">
              <Select {...profileForm.register('barangay_id')}>
                <option value="">Select barangay</option>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="pt-1">
              <Button type="submit" loading={profileForm.formState.isSubmitting}>
                Save changes
              </Button>
            </div>
          </form>
        </div>

        <div className="card p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-card-title text-ink">Change password</h2>
          <p className="mt-0.5 text-[12px] text-muted">Choose a strong password of at least 8 characters.</p>

          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mt-4 flex flex-col gap-3.5" noValidate>
            <Field label="New password" error={passwordForm.formState.errors.password?.message} required>
              <Input type="password" {...passwordForm.register('password')} />
            </Field>
            <Field label="Confirm new password" error={passwordForm.formState.errors.confirm_password?.message} required>
              <Input type="password" {...passwordForm.register('confirm_password')} />
            </Field>
            <div className="pt-1">
              <Button type="submit" variant="secondary" loading={passwordForm.formState.isSubmitting}>
                Update password
              </Button>
            </div>
          </form>
        </div>
      </div>
      <div className="card p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-card-title text-ink">My recent activity</h2>
        <p className="mt-0.5 text-[12px] text-muted">Actions you have performed on EvacReady Mati.</p>
        {myLogs.length === 0 ? (
          <p className="mt-3 text-[13px] text-muted">No recent activity recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {myLogs.slice(0, 15).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13px]">
                <div className="min-w-0">
                  <span className="font-semibold text-ink">{l.action}</span>
                  {l.record_label && <span className="text-muted"> · {l.record_label}</span>}
                </div>
                <span className="text-[11px] text-muted">{formatDateTime(l.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

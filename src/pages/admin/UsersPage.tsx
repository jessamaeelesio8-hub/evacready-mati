import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, Search, Ban, CheckCircle2, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useAuth } from '../../contexts/AuthContext';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  adminCreateUser,
  adminDeleteUser,
  adminSetUserBlock,
  getUsers,
} from '../../services/supabase/dataService';
import type { Profile } from '../../types/models';
import { formatDate } from '../../utils/format';

const createSchema = z.object({
  full_name: z.string().min(2, 'Enter full name').max(120),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['standard_user', 'admin']),
  contact_number: z.string().max(20).optional(),
  barangay_id: z.string().optional(),
});

type CreateValues = z.infer<typeof createSchema>;

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();

  const [rows, setRows] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [blockTarget, setBlockTarget] = useState<Profile | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [blockBusy, setBlockBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { role: 'standard_user' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      setRows(await getUsers());
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter === 'active' && u.is_blocked) return false;
      if (statusFilter === 'blocked' && !u.is_blocked) return false;
      if (q && !`${u.full_name} ${u.email} ${u.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, roleFilter, statusFilter]);

  const onAddUser = async (values: CreateValues) => {
    try {
      await adminCreateUser({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
        role: values.role,
        contact_number: values.contact_number?.trim() || null,
        barangay_id: values.barangay_id ? Number(values.barangay_id) : null,
      });
      success('User created', `${values.full_name} (${values.role === 'admin' ? 'Admin' : 'Standard User'}) has been added.`);
      reset({ role: 'standard_user' });
      setAddOpen(false);
      await load();
    } catch (e) {
      toastError('Create user failed', e instanceof Error ? e.message : 'Unable to create user.');
    }
  };

  const openBlockModal = (target: Profile) => {
    setBlockTarget(target);
    setBlockReason(target.blocked_reason ?? '');
  };

  const handleConfirmBlock = async () => {
    if (!blockTarget) return;
    setBlockBusy(true);
    const nextBlocked = !blockTarget.is_blocked;
    try {
      await adminSetUserBlock(blockTarget.id, nextBlocked, blockReason);
      success(
        nextBlocked ? 'User blocked' : 'User unblocked',
        nextBlocked
          ? `${blockTarget.full_name} can no longer sign in or submit reports.`
          : `${blockTarget.full_name} now has access again.`,
      );
      setBlockTarget(null);
      await load();
    } catch (e) {
      toastError('Update failed', e instanceof Error ? e.message : 'Unable to update block status.');
    } finally {
      setBlockBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await adminDeleteUser(deleteTarget.id);
      success('User deleted', `${deleteTarget.full_name} has been permanently removed.`);
      setDeleteTarget(null);
      await load();
    } catch (e) {
      toastError('Delete failed', e instanceof Error ? e.message : 'Unable to delete user.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="User Management"
        subtitle="Add users, block or unblock accounts, and remove accounts across Admin and Standard User roles."
        actions={
          <Button onClick={() => setAddOpen(true)} leftIcon={<UserPlus className="h-4 w-4" />}>
            Add User
          </Button>
        }
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or barangay"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="standard_user">Standard User</option>
          </select>
          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Add a user or clear your search filters."
          action={
            <Button onClick={() => setAddOpen(true)} leftIcon={<UserPlus className="h-4 w-4" />}>
              Add User
            </Button>
          }
        />
      ) : (
        <>
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-bg/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">
                          {u.full_name} {isSelf && <span className="text-[11px] font-normal text-muted">(You)</span>}
                        </div>
                        <div className="text-[11px] text-muted">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={u.role === 'admin' ? 'navy' : 'info'}>
                          {u.role === 'admin' ? 'ADMIN' : 'STANDARD USER'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{u.barangay?.name ?? '—'}</td>
                      <td className="px-4 py-3">
                        <Badge tone={u.is_blocked ? 'danger' : 'success'}>
                          {u.is_blocked ? 'Blocked' : 'Active'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(u.created_at)}</td>
                      <td className="px-4 py-3 text-right">
                        {isSelf ? (
                          <span className="text-[11px] text-muted">Current session</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openBlockModal(u)}
                              leftIcon={
                                u.is_blocked ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                ) : (
                                  <Ban className="h-3.5 w-3.5 text-warning" />
                                )
                              }
                            >
                              {u.is_blocked ? 'Unblock' : 'Block'}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteTarget(u)}
                              aria-label={`Delete ${u.full_name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-emergency" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {filtered.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <div key={u.id} className="card flex flex-col gap-2 p-4 shadow-[var(--shadow-card)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={u.role === 'admin' ? 'navy' : 'info'}>
                      {u.role === 'admin' ? 'ADMIN' : 'STANDARD USER'}
                    </Badge>
                    <Badge tone={u.is_blocked ? 'danger' : 'success'}>
                      {u.is_blocked ? 'Blocked' : 'Active'}
                    </Badge>
                  </div>
                  <h3 className="text-[15px] font-semibold text-ink">
                    {u.full_name} {isSelf && <span className="text-[11px] font-normal text-muted">(You)</span>}
                  </h3>
                  <p className="text-[12px] text-muted">
                    {u.email} · {u.barangay?.name ?? 'No barangay'}
                  </p>
                  {!isSelf && (
                    <div className="mt-1 flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openBlockModal(u)}
                        leftIcon={u.is_blocked ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                      >
                        {u.is_blocked ? 'Unblock' : 'Block'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(u)}>
                        <Trash2 className="h-3.5 w-3.5 text-emergency" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add User Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add User"
        subtitle="Create a new Standard User or Admin account without leaving your current session."
      >
        <form onSubmit={handleSubmit(onAddUser)} className="flex flex-col gap-3.5" noValidate>
          <Field label="Full name" error={errors.full_name?.message} required>
            <Input placeholder="Full name" hasError={Boolean(errors.full_name)} {...register('full_name')} />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <Input type="email" placeholder="user@example.com" hasError={Boolean(errors.email)} {...register('email')} />
          </Field>
          <Field label="Temporary password" error={errors.password?.message} required>
            <Input type="password" placeholder="At least 8 characters" hasError={Boolean(errors.password)} {...register('password')} />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Role" required>
              <Select {...register('role')}>
                <option value="standard_user">Standard User</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
            <Field label="Barangay">
              <Select {...register('barangay_id')}>
                <option value="">Select barangay</option>
                {barangays.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Contact number">
            <Input type="tel" placeholder="Optional contact number" {...register('contact_number')} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Block / Unblock Modal */}
      <Modal
        open={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={blockTarget?.is_blocked ? 'Unblock User?' : 'Block User?'}
        subtitle={blockTarget ? `${blockTarget.full_name} (${blockTarget.email})` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBlockTarget(null)} disabled={blockBusy}>
              Cancel
            </Button>
            <Button
              variant={blockTarget?.is_blocked ? 'primary' : 'danger'}
              onClick={() => void handleConfirmBlock()}
              loading={blockBusy}
            >
              {blockTarget?.is_blocked ? 'Unblock User' : 'Block User'}
            </Button>
          </>
        }
      >
        {blockTarget && (
          <div className="flex flex-col gap-3">
            <p className="text-[13px] text-ink">
              {blockTarget.is_blocked
                ? 'This user will be able to sign in and submit community reports again.'
                : 'Blocked users are signed out and cannot sign in, edit their profile, or submit reports.'}
            </p>
            {!blockTarget.is_blocked && (
              <Field label="Reason (optional)">
                <Textarea
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g., Repeated false hazard reports"
                />
              </Field>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteBusy}
        title="Delete user account?"
        description={`Permanently delete "${deleteTarget?.full_name}" (${deleteTarget?.email})? This removes their login and profile from Supabase.`}
      />
    </div>
  );
}

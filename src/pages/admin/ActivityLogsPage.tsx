import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Badge } from '../../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { getActivityLogs } from '../../services/supabase/dataService';
import type { ActivityLog } from '../../types/models';
import type { Tone } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';

const ACTION_TONE: Record<ActivityLog['action_type'], Tone> = {
  create: 'success',
  update: 'info',
  delete: 'danger',
  status_change: 'warning',
};

export function ActivityLogsPage() {
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      setRows(await getActivityLogs());
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((l) => {
      if (roleFilter && (l.actor?.role ?? 'standard_user') !== roleFilter) return false;
      if (typeFilter && l.action_type !== typeFilter) return false;
      if (
        q &&
        !`${l.action} ${l.record_label ?? ''} ${l.actor?.full_name ?? ''} ${l.actor?.email ?? ''} ${l.table_name}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, search, roleFilter, typeFilter]);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Activity Logs"
        subtitle="Live audit trail of both Admin operations and Standard User actions recorded by database triggers."
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, record, or user"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by actor role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin Actions</option>
            <option value="standard_user">Standard User Actions</option>
          </select>
          <select
            aria-label="Filter by action type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Action Types</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="status_change">Status Change</option>
            <option value="delete">Delete</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching activity logs"
          description="Admin edits and resident submissions or profile updates will appear here automatically."
        />
      ) : (
        <>
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Affected record</th>
                  <th className="px-4 py-3">Actor &amp; Role</th>
                  <th className="px-4 py-3">Date &amp; time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {filtered.map((l) => {
                  const isAdminActor = l.actor?.role === 'admin';
                  return (
                    <tr key={l.id} className="hover:bg-bg/40">
                      <td className="px-4 py-3 font-semibold text-ink">{l.action}</td>
                      <td className="px-4 py-3">
                        <Badge tone={ACTION_TONE[l.action_type]}>{l.action_type.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{l.record_label ?? l.record_id ?? '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-ink">{l.actor?.full_name ?? l.actor?.email ?? 'System'}</span>
                          {l.actor?.role && (
                            <Badge tone={isAdminActor ? 'navy' : 'info'}>
                              {isAdminActor ? 'ADMIN' : 'USER'}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDateTime(l.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2.5 md:hidden">
            {filtered.map((l) => {
              const isAdminActor = l.actor?.role === 'admin';
              return (
                <div key={l.id} className="card flex flex-col gap-1.5 p-3.5 shadow-[var(--shadow-card)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge tone={ACTION_TONE[l.action_type]}>{l.action_type.replace('_', ' ')}</Badge>
                      {l.actor?.role && (
                        <Badge tone={isAdminActor ? 'navy' : 'info'}>
                          {isAdminActor ? 'ADMIN' : 'USER'}
                        </Badge>
                      )}
                    </div>
                    <span className="text-[11px] text-muted">{formatDateTime(l.created_at)}</span>
                  </div>
                  <p className="text-[14px] font-semibold text-ink">{l.action}</p>
                  <p className="text-[12px] text-muted">
                    {l.record_label ?? l.record_id ?? '—'} · {l.actor?.full_name ?? l.actor?.email ?? 'System'}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

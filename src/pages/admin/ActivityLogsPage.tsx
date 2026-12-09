import { useCallback, useEffect, useState } from 'react';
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

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Activity Logs"
        subtitle="Audit trail of administrative changes recorded automatically by database triggers."
      />

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No activity logged yet"
          description="Create, edit, or delete records as an Admin and actions will appear here automatically."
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
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Date &amp; time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {rows.map((l) => (
                  <tr key={l.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-semibold text-ink">{l.action}</td>
                    <td className="px-4 py-3">
                      <Badge tone={ACTION_TONE[l.action_type]}>{l.action_type.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{l.record_label ?? l.record_id ?? '—'}</td>
                    <td className="px-4 py-3 text-muted">{l.actor?.full_name ?? l.actor?.email ?? 'Admin'}</td>
                    <td className="px-4 py-3 text-muted">{formatDateTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2.5 md:hidden">
            {rows.map((l) => (
              <div key={l.id} className="card flex flex-col gap-1.5 p-3.5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={ACTION_TONE[l.action_type]}>{l.action_type.replace('_', ' ')}</Badge>
                  <span className="text-[11px] text-muted">{formatDateTime(l.created_at)}</span>
                </div>
                <p className="text-[14px] font-semibold text-ink">{l.action}</p>
                <p className="text-[12px] text-muted">
                  {l.record_label ?? l.record_id ?? '—'} · {l.actor?.full_name ?? 'Admin'}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

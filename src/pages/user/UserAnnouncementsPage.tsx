import { useCallback, useEffect, useState } from 'react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Badge } from '../../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { getAnnouncements } from '../../services/supabase/dataService';
import type { Announcement } from '../../types/models';
import { ANNOUNCEMENT_CATEGORIES, PRIORITIES, labelOf, optionOf } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';

export function UserAnnouncementsPage() {
  const [rows, setRows] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getAnnouncements();
      setRows(res.data.filter((a) => a.status === 'published'));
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

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="Emergency Announcements"
        subtitle="Stay informed with emergency alerts, evacuation notices, weather warnings, and relief schedules."
      />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState title="No announcements published" description="Check back later for updates from Mati City." />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((a) => {
            const urgent = a.priority === 'urgent';
            return (
              <article
                key={a.id}
                className={`card flex flex-col gap-2.5 p-5 shadow-[var(--shadow-card)] ${
                  urgent ? 'border-l-4 border-l-emergency bg-tint-red/25' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={optionOf(PRIORITIES, a.priority)?.tone}>{labelOf(PRIORITIES, a.priority)}</Badge>
                    <Badge tone={optionOf(ANNOUNCEMENT_CATEGORIES, a.category)?.tone}>
                      {labelOf(ANNOUNCEMENT_CATEGORIES, a.category)}
                    </Badge>
                    {a.is_sample && <Badge tone="navy">Sample</Badge>}
                  </div>
                  <span className="text-[11px] text-muted">
                    {a.barangay?.name ?? 'City-wide'} · {formatDateTime(a.published_at ?? a.created_at)}
                  </span>
                </div>
                <h2 className="text-[17px] font-semibold text-ink">{a.title}</h2>
                <p className="text-[14px] leading-6 text-ink/90 whitespace-pre-line">{a.body}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

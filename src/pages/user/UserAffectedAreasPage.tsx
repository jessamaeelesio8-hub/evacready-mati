import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Map as MapIcon } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useBarangays } from '../../hooks/useBarangays';
import { getAffectedAreas } from '../../services/supabase/dataService';
import type { AffectedArea } from '../../types/models';
import { HAZARD_TYPES, SEVERITY, VERIFICATION, labelOf, optionOf } from '../../utils/constants';
import { formatDate } from '../../utils/format';

export function UserAffectedAreasPage() {
  const barangays = useBarangays();
  const [rows, setRows] = useState<AffectedArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [hazardFilter, setHazardFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getAffectedAreas();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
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
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.name} ${r.description ?? ''} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, hazardFilter, severityFilter, barangayFilter]);

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="Affected Areas"
        subtitle="Monitor reported flooding, landslides, road damage, and high-risk hazard zones."
        actions={
          <Link to="/app/map">
            <Button variant="secondary" leftIcon={<MapIcon className="h-4 w-4" />}>
              View on map
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search affected areas"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by hazard"
            value={hazardFilter}
            onChange={(e) => setHazardFilter(e.target.value)}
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
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Severities</option>
            {SEVERITY.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => setBarangayFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Barangays</option>
            {barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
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
        <EmptyState title="No affected areas found" description="No reported hazard zones match your current filters." />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((a) => (
            <div
              key={a.id}
              className={`card flex flex-col gap-2.5 p-4 shadow-[var(--shadow-card)] ${
                a.severity === 'high' ? 'border-l-4 border-l-emergency bg-tint-red/20' : ''
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone={optionOf(SEVERITY, a.severity)?.tone}>{labelOf(SEVERITY, a.severity)}</Badge>
                <Badge tone={optionOf(VERIFICATION, a.verification_status)?.tone}>
                  {labelOf(VERIFICATION, a.verification_status)}
                </Badge>
                {a.is_sample && <Badge tone="navy">Sample data</Badge>}
              </div>
              <h3 className="text-[16px] font-semibold text-ink">{a.name}</h3>
              <p className="text-[12px] text-muted">
                {labelOf(HAZARD_TYPES, a.hazard_type)} · {a.barangay?.name} · Reported {formatDate(a.date_reported)}
              </p>
              {a.description && <p className="text-[13px] leading-5 text-ink">{a.description}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

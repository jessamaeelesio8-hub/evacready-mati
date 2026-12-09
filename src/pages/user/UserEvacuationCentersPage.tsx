import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Map as MapIcon, Phone, ArrowRight } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ProgressBar, Skeleton } from '../../components/ui/Feedback';
import { useBarangays } from '../../hooks/useBarangays';
import { getEvacuationCenters } from '../../services/supabase/dataService';
import type { EvacuationCenter } from '../../types/models';
import { CENTER_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatRelative, occupancyPercent } from '../../utils/format';

export function UserEvacuationCentersPage() {
  const barangays = useBarangays();
  const [rows, setRows] = useState<EvacuationCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');
  const [viewing, setViewing] = useState<EvacuationCenter | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getEvacuationCenters();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load evacuation centers.');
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
      if (statusFilter && r.status !== statusFilter) return false;
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.name} ${r.address} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, statusFilter, barangayFilter]);

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="Evacuation Centers"
        subtitle="Check shelter capacity, occupancy, and available slots across Mati City."
        actions={
          <Link to="/app/map">
            <Button variant="secondary" leftIcon={<MapIcon className="h-4 w-4" />}>
              Map view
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
            placeholder="Search evacuation centers"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by availability"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Statuses</option>
            {CENTER_STATUS.map((s) => (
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
        <EmptyState title="No evacuation centers found" description="Try another barangay or clear your search." />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const pct = occupancyPercent(c.current_occupancy, c.capacity);
            const st = optionOf(CENTER_STATUS, c.status);
            return (
              <div key={c.id} className="card flex flex-col justify-between gap-3 p-4 shadow-[var(--shadow-card)]">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={st?.tone}>{st?.label}</Badge>
                    {c.is_sample && <Badge tone="navy">Sample</Badge>}
                  </div>
                  <h3 className="text-[16px] font-semibold text-ink">{c.name}</h3>
                  <p className="text-[12px] text-muted">
                    {c.barangay?.name ?? 'Mati City'} · {c.address}
                  </p>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-muted">Occupancy</span>
                      <span className="font-semibold text-ink">
                        {c.current_occupancy} / {c.capacity} · {c.available_slots} open
                      </span>
                    </div>
                    <ProgressBar value={pct} tone={pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : 'success'} />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[11px] text-muted">Updated {formatRelative(c.updated_at)}</span>
                  <Button variant="secondary" size="sm" onClick={() => setViewing(c)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    View details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name ?? 'Center Details'}>
        {viewing && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex items-center gap-2">
              <Badge tone={optionOf(CENTER_STATUS, viewing.status)?.tone}>{labelOf(CENTER_STATUS, viewing.status)}</Badge>
              {viewing.is_sample && <Badge tone="navy">Sample data</Badge>}
            </div>
            <p className="text-muted">
              {viewing.barangay?.name} · {viewing.address}
            </p>
            <div className="rounded-[10px] bg-bg p-3">
              <p className="font-semibold text-ink">
                {viewing.current_occupancy} / {viewing.capacity} occupied ({viewing.available_slots} slots available)
              </p>
              <p className="mt-1 text-[12px] text-muted">Last updated {formatRelative(viewing.updated_at)}</p>
            </div>
            <p className="flex items-center gap-1.5 text-muted">
              <Phone className="h-4 w-4" />
              {viewing.contact_number || 'Contact not provided'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

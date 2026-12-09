import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Map as MapIcon, Phone } from 'lucide-react';
import { PageHeader, OfflineBanner } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useBarangays } from '../../hooks/useBarangays';
import { getStores } from '../../services/supabase/dataService';
import type { Store } from '../../types/models';
import { OPERATING_STATUS, STORE_CATEGORIES, isWaterCategory, labelOf, optionOf } from '../../utils/constants';
import { formatRelative } from '../../utils/format';

export function UserFoodWaterPage() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const barangays = useBarangays();
  const [rows, setRows] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(
    initialType === 'water' ? 'water_only' : initialType === 'food' ? 'food_only' : '',
  );
  const [barangayFilter, setBarangayFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await getStores();
      setRows(res.data);
      setIsStale(res.isStale);
      setCachedAt(res.cachedAt);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load food & water locations.');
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
      if (categoryFilter === 'water_only' && !isWaterCategory(r.category)) return false;
      if (categoryFilter === 'food_only' && isWaterCategory(r.category)) return false;
      if (categoryFilter && categoryFilter !== 'water_only' && categoryFilter !== 'food_only' && r.category !== categoryFilter) {
        return false;
      }
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.name} ${r.address} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, categoryFilter, barangayFilter]);

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="Food & Water Locator"
        subtitle="Find groceries, public markets, sari-sari stores, food suppliers, and drinking water stations."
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
            placeholder="Search stores or water stations"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Categories</option>
            <option value="food_only">All Food Stores</option>
            <option value="water_only">All Water Stations</option>
            {STORE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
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
        <EmptyState title="No locations found" description="Try selecting another category or barangay." />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <div key={s.id} className="card flex flex-col justify-between gap-3 p-4 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={optionOf(OPERATING_STATUS, s.operating_status)?.tone}>
                    {labelOf(OPERATING_STATUS, s.operating_status)}
                  </Badge>
                  <Badge tone={isWaterCategory(s.category) ? 'info' : 'warning'}>
                    {labelOf(STORE_CATEGORIES, s.category)}
                  </Badge>
                </div>
                <h3 className="text-[16px] font-semibold text-ink">{s.name}</h3>
                <p className="text-[12px] text-muted">
                  {s.barangay?.name} · {s.address}
                </p>
                {s.store_products && s.store_products.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {s.store_products.map((p) => (
                      <span key={p.item_id} className="rounded bg-bg px-2 py-0.5 text-[11px] text-ink">
                        {p.item?.name} ({p.availability.replace('_', ' ')})
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-line pt-2.5 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {s.contact_number || 'No contact listed'}
                </span>
                <span>{formatRelative(s.updated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

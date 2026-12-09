import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, List, Map as MapIcon, X, ArrowRight, Phone, MapPin } from 'lucide-react';
import { DisasterMap, type SelectedMapEntity } from './DisasterMap';
import { useMapData } from '../../hooks/useMapData';
import { useBarangays } from '../../hooks/useBarangays';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressBar, Skeleton, EmptyState } from '../ui/Feedback';
import { OfflineBanner } from '../common/Common';
import {
  CENTER_STATUS,
  HAZARD_TYPES,
  OPERATING_STATUS,
  REPORT_CATEGORIES,
  REPORT_STATUS,
  SEVERITY,
  STORE_CATEGORIES,
  VERIFICATION,
  labelOf,
  optionOf,
} from '../../utils/constants';
import { formatRelative, occupancyPercent } from '../../utils/format';

export function MapWorkspace({
  mode,
}: {
  mode: 'public' | 'admin' | 'user';
}) {
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);
  const [barangayFilter, setBarangayFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [view, setView] = useState<'map' | 'list'>('map');
  const [selected, setSelected] = useState<SelectedMapEntity | null>(null);

  const barangays = useBarangays();
  const { centers, stores, areas, supplies, reports, loading, isStale, cachedAt } = useMapData(mode !== 'public');

  const q = query.trim().toLowerCase();

  const filteredCenters = useMemo(
    () =>
      centers.filter((c) => {
        if (barangayFilter && String(c.barangay_id) !== barangayFilter) return false;
        if (q && !`${c.name} ${c.address} ${c.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
        return categoryFilter === 'all' || categoryFilter === 'centers';
      }),
    [centers, barangayFilter, q, categoryFilter],
  );

  const filteredStores = useMemo(
    () =>
      stores.filter((s) => {
        if (barangayFilter && String(s.barangay_id) !== barangayFilter) return false;
        if (q && !`${s.name} ${s.address} ${s.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
        return categoryFilter === 'all' || categoryFilter === 'stores';
      }),
    [stores, barangayFilter, q, categoryFilter],
  );

  const filteredAreas = useMemo(
    () =>
      areas.filter((a) => {
        if (barangayFilter && String(a.barangay_id) !== barangayFilter) return false;
        if (q && !`${a.name} ${a.description ?? ''} ${a.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
        return categoryFilter === 'all' || categoryFilter === 'areas';
      }),
    [areas, barangayFilter, q, categoryFilter],
  );

  const filteredReports = useMemo(
    () =>
      reports.filter((r) => {
        if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
        if (q && !`${r.title} ${r.description} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
        return categoryFilter === 'all' || categoryFilter === 'reports';
      }),
    [reports, barangayFilter, q, categoryFilter],
  );

  const renderDetailContent = (entity: SelectedMapEntity) => {
    if (entity.kind === 'center') {
      const c = entity.data;
      const st = optionOf(CENTER_STATUS, c.status);
      const pct = occupancyPercent(c.current_occupancy, c.capacity);
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Badge tone={st?.tone}>{st?.label}</Badge>
            {c.is_sample && <Badge tone="navy">Sample data</Badge>}
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-ink">{c.name}</h3>
            <p className="mt-0.5 text-[12px] text-muted">
              Evacuation center · {c.barangay?.name ?? 'Mati City'}
            </p>
            <p className="mt-1 text-[12px] text-muted">{c.address}</p>
          </div>
          <div className="flex flex-col gap-1.5 rounded-[10px] bg-bg p-3">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-muted">Occupancy</span>
              <span className="font-semibold text-ink">
                {c.current_occupancy} / {c.capacity}
              </span>
            </div>
            <ProgressBar value={pct} tone={pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : 'success'} />
            <p className="text-[11px] text-muted">
              {c.available_slots} slots available · Updated {formatRelative(c.updated_at)}
            </p>
          </div>
          <p className="flex items-center gap-1.5 text-[12px] text-muted">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            {c.contact_number || 'Contact not provided'}
          </p>
          {mode === 'admin' && (
            <Link to="/admin/evacuation-centers">
              <Button fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                Manage center
              </Button>
            </Link>
          )}
        </div>
      );
    }

    if (entity.kind === 'store') {
      const s = entity.data;
      const st = optionOf(OPERATING_STATUS, s.operating_status);
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Badge tone={st?.tone}>{st?.label}</Badge>
            {s.is_sample && <Badge tone="navy">Sample data</Badge>}
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-ink">{s.name}</h3>
            <p className="mt-0.5 text-[12px] text-muted">
              {labelOf(STORE_CATEGORIES, s.category)} · {s.barangay?.name ?? 'Mati City'}
            </p>
            <p className="mt-1 text-[12px] text-muted">{s.address}</p>
          </div>
          {s.store_products && s.store_products.length > 0 && (
            <div className="rounded-[10px] bg-bg p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Available products</p>
              <ul className="mt-1.5 flex flex-col gap-1 text-[12px]">
                {s.store_products.map((p) => (
                  <li key={p.item_id} className="flex items-center justify-between">
                    <span className="text-ink">{p.item?.name ?? 'Supply'}</span>
                    <span className="capitalize text-muted">{p.availability.replace('_', ' ')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="flex items-center gap-1.5 text-[12px] text-muted">
            <Phone className="h-3.5 w-3.5 shrink-0" />
            {s.contact_number || 'Contact not provided'}
          </p>
          {mode === 'admin' && (
            <Link to="/admin/food-water">
              <Button fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                Manage location
              </Button>
            </Link>
          )}
        </div>
      );
    }

    if (entity.kind === 'area') {
      const a = entity.data;
      const sev = optionOf(SEVERITY, a.severity);
      const ver = optionOf(VERIFICATION, a.verification_status);
      return (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={sev?.tone}>{sev?.label}</Badge>
            <Badge tone={ver?.tone}>{ver?.label}</Badge>
            {a.is_sample && <Badge tone="navy">Sample data</Badge>}
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-ink">{a.name}</h3>
            <p className="mt-0.5 text-[12px] text-muted">
              {labelOf(HAZARD_TYPES, a.hazard_type)} · {a.barangay?.name ?? 'Mati City'}
            </p>
          </div>
          {a.description && <p className="text-[13px] leading-5 text-ink">{a.description}</p>}
          <p className="text-[11px] text-muted">Updated {formatRelative(a.updated_at)}</p>
          {mode === 'admin' && (
            <Link to="/admin/affected-areas">
              <Button fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                Manage affected area
              </Button>
            </Link>
          )}
        </div>
      );
    }

    const r = entity.data;
    const st = optionOf(REPORT_STATUS, r.status);
    return (
      <div className="flex flex-col gap-3">
        <Badge tone={st?.tone}>{st?.label}</Badge>
        <div>
          <h3 className="text-[16px] font-semibold text-ink">{r.title}</h3>
          <p className="mt-0.5 text-[12px] text-muted">
            {labelOf(REPORT_CATEGORIES, r.category)} · {r.barangay?.name ?? 'Mati City'}
          </p>
        </div>
        <p className="text-[13px] leading-5 text-ink">{r.description}</p>
        <p className="text-[11px] text-muted">Submitted {formatRelative(r.created_at)}</p>
        {mode === 'admin' && (
          <Link to="/admin/community-reports">
            <Button fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
              Review report
            </Button>
          </Link>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      {/* Search + Filters + Map/List Switch (matches Figma Disaster Map toolbar) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search locations"
              className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => setView((v) => (v === 'map' ? 'list' : 'map'))}
            leftIcon={view === 'map' ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}
          >
            {view === 'map' ? 'List' : 'Map'}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => setBarangayFilter(e.target.value)}
            className="min-h-[36px] rounded-[8px] border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink focus:border-deep-blue focus:outline-none"
          >
            <option value="">All Barangays</option>
            {barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[36px] rounded-[8px] border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink focus:border-deep-blue focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="centers">Evacuation Centers ({centers.length})</option>
            <option value="areas">Affected Areas ({areas.length})</option>
            <option value="stores">Food & Water ({stores.length})</option>
            {mode !== 'public' && <option value="reports">Community Reports ({reports.length})</option>}
          </select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-[460px] w-full" />
      ) : view === 'map' ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
          <DisasterMap
            centers={filteredCenters}
            stores={filteredStores}
            areas={filteredAreas}
            supplies={supplies}
            reports={filteredReports}
            selected={selected}
            onSelect={setSelected}
            heightClass="h-[440px] md:h-[540px] xl:h-[580px]"
          />

          {/* Desktop side details panel (xl+) */}
          <div className="hidden xl:block">
            <div className="card sticky top-20 p-4 shadow-[var(--shadow-card)]">
              {selected ? (
                <>
                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="rounded p-1 text-muted hover:bg-bg hover:text-ink"
                      aria-label="Clear selection"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {renderDetailContent(selected)}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <MapPin className="h-7 w-7 text-muted" />
                  <p className="mt-2 text-[14px] font-semibold text-ink">Select a map marker</p>
                  <p className="mt-1 text-[12px] text-muted">
                    Click any evacuation center, food or water location, affected area, or report to inspect its details.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Mobile & Tablet bottom sheet for selected location */}
          {selected && (
            <div className="xl:hidden">
              <div
                className="fixed inset-x-0 bottom-16 z-[1050] mx-2 rounded-[16px] border border-line bg-surface p-4 shadow-[var(--shadow-pop)] md:bottom-4 md:mx-auto md:max-w-lg"
                role="dialog"
                aria-label="Selected location details"
              >
                <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-line" />
                <div className="flex justify-end -mt-3 mb-1">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded p-1 text-muted hover:bg-bg hover:text-ink"
                    aria-label="Close details"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {renderDetailContent(selected)}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* List view */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredCenters.map((c) => (
            <button
              key={`lc-${c.id}`}
              type="button"
              onClick={() => {
                setSelected({ kind: 'center', data: c });
                setView('map');
              }}
              className="card flex flex-col gap-1.5 p-4 text-left hover:border-deep-blue cursor-pointer"
            >
              <Badge tone={optionOf(CENTER_STATUS, c.status)?.tone}>{labelOf(CENTER_STATUS, c.status)}</Badge>
              <p className="text-[14px] font-semibold text-ink">{c.name}</p>
              <p className="text-[12px] text-muted">Evacuation Center · {c.barangay?.name}</p>
              <p className="text-[12px] text-muted">
                {c.current_occupancy} / {c.capacity} · {c.available_slots} slots open
              </p>
            </button>
          ))}
          {filteredAreas.map((a) => (
            <button
              key={`la-${a.id}`}
              type="button"
              onClick={() => {
                setSelected({ kind: 'area', data: a });
                setView('map');
              }}
              className="card flex flex-col gap-1.5 p-4 text-left hover:border-deep-blue cursor-pointer"
            >
              <Badge tone={optionOf(SEVERITY, a.severity)?.tone}>{labelOf(SEVERITY, a.severity)}</Badge>
              <p className="text-[14px] font-semibold text-ink">{a.name}</p>
              <p className="text-[12px] text-muted">
                {labelOf(HAZARD_TYPES, a.hazard_type)} · {a.barangay?.name}
              </p>
            </button>
          ))}
          {filteredStores.map((s) => (
            <button
              key={`ls-${s.id}`}
              type="button"
              onClick={() => {
                setSelected({ kind: 'store', data: s });
                setView('map');
              }}
              className="card flex flex-col gap-1.5 p-4 text-left hover:border-deep-blue cursor-pointer"
            >
              <Badge tone={optionOf(OPERATING_STATUS, s.operating_status)?.tone}>
                {labelOf(OPERATING_STATUS, s.operating_status)}
              </Badge>
              <p className="text-[14px] font-semibold text-ink">{s.name}</p>
              <p className="text-[12px] text-muted">
                {labelOf(STORE_CATEGORIES, s.category)} · {s.barangay?.name}
              </p>
            </button>
          ))}
          {filteredCenters.length + filteredAreas.length + filteredStores.length === 0 && (
            <div className="col-span-full">
              <EmptyState
                title="No matching locations"
                description="Try clearing your search or selecting another barangay."
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

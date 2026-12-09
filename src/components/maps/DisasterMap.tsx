import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Layers, Plus, Minus, Crosshair, ChevronDown, ChevronUp } from 'lucide-react';
import type {
  AffectedArea,
  CenterSupplyStatus,
  CommunityReport,
  EvacuationCenter,
  Store,
} from '../../types/models';
import { isWaterCategory, MATI_CENTER } from '../../utils/constants';
import { cn } from '../../utils/format';

export type MapLayerKey = 'centers' | 'areas' | 'food' | 'water' | 'relief' | 'reports';

export type SelectedMapEntity =
  | { kind: 'center'; data: EvacuationCenter }
  | { kind: 'store'; data: Store }
  | { kind: 'area'; data: AffectedArea }
  | { kind: 'report'; data: CommunityReport };

const MARKER_SVG: Record<MapLayerKey, { bg: string; svg: string }> = {
  centers: {
    bg: '#16a34a',
    svg: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  areas: {
    bg: '#dc2626',
    svg: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  food: {
    bg: '#f59e0b',
    svg: '<circle cx="9" cy="20" r="1.5" fill="white"/><circle cx="18" cy="20" r="1.5" fill="white"/><path d="M2 3h3l2.4 12.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H6" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  water: {
    bg: '#2563eb',
    svg: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  relief: {
    bg: '#9333ea',
    svg: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>',
  },
  reports: {
    bg: '#b7791f',
    svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round"/><path d="M14 2v6h6M8 13h8M8 17h5" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>',
  },
};

function createCategoryIcon(kind: MapLayerKey, selected = false): L.DivIcon {
  const { bg, svg } = MARKER_SVG[kind];
  const size = selected ? 38 : 32;
  const ring = selected ? 'box-shadow:0 0 0 4px rgba(18,48,71,0.28), 0 4px 10px rgba(0,0,0,0.28);' : 'box-shadow:0 2px 6px rgba(0,0,0,0.28);';
  return L.divIcon({
    className: 'evac-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;${ring}"><svg width="16" height="16" viewBox="0 0 24 24">${svg}</svg></div>`,
  });
}

function polygonStyle(area: AffectedArea): L.PathOptions {
  if (area.verification_status === 'unverified') {
    return { color: '#64748b', fillColor: '#64748b', fillOpacity: 0.28, weight: 2, dashArray: '4 4' };
  }
  if (area.severity === 'high') {
    return { color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.34, weight: 2 };
  }
  if (area.severity === 'moderate') {
    return { color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.3, weight: 2 };
  }
  return { color: '#eab308', fillColor: '#eab308', fillOpacity: 0.25, weight: 2 };
}

function MapController({
  focusPoint,
  onReady,
}: {
  focusPoint?: [number, number] | null;
  onReady?: (map: L.Map) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onReady?.(map);
    const timer = window.setTimeout(() => map.invalidateSize(), 150);
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [map, onReady]);

  useEffect(() => {
    if (focusPoint) {
      map.flyTo(focusPoint, Math.max(map.getZoom(), 14), { duration: 0.6 });
    }
  }, [focusPoint, map]);

  return null;
}

const LAYER_LABELS: { key: MapLayerKey; label: string; color: string }[] = [
  { key: 'centers', label: 'Evacuation centers', color: '#16a34a' },
  { key: 'areas', label: 'Affected areas', color: '#dc2626' },
  { key: 'food', label: 'Food stores', color: '#f59e0b' },
  { key: 'water', label: 'Water stations', color: '#2563eb' },
  { key: 'relief', label: 'Relief resources', color: '#9333ea' },
  { key: 'reports', label: 'Community reports', color: '#b7791f' },
];

export interface DisasterMapProps {
  centers: EvacuationCenter[];
  stores: Store[];
  areas: AffectedArea[];
  supplies?: CenterSupplyStatus[];
  reports?: CommunityReport[];
  selected?: SelectedMapEntity | null;
  onSelect?: (entity: SelectedMapEntity) => void;
  heightClass?: string;
  showHeader?: boolean;
  headerAction?: React.ReactNode;
  compactLegend?: boolean;
  initialLayers?: Partial<Record<MapLayerKey, boolean>>;
}

export function DisasterMap({
  centers,
  stores,
  areas,
  supplies = [],
  reports = [],
  selected,
  onSelect,
  heightClass = 'h-[360px] md:h-[440px]',
  showHeader = true,
  headerAction,
  compactLegend = false,
  initialLayers,
}: DisasterMapProps) {
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(!compactLegend);
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [layers, setLayers] = useState<Record<MapLayerKey, boolean>>({
    centers: initialLayers?.centers ?? true,
    areas: initialLayers?.areas ?? true,
    food: initialLayers?.food ?? true,
    water: initialLayers?.water ?? true,
    relief: initialLayers?.relief ?? true,
    reports: initialLayers?.reports ?? true,
  });

  const reliefCenterIds = useMemo(() => new Set(supplies.filter((s) => s.quantity > 0).map((s) => s.center_id)), [supplies]);
  const foodStores = useMemo(() => stores.filter((s) => !isWaterCategory(s.category)), [stores]);
  const waterStores = useMemo(() => stores.filter((s) => isWaterCategory(s.category)), [stores]);

  const focusPoint = useMemo<[number, number] | null>(() => {
    if (!selected) return null;
    if (selected.kind === 'report') {
      return selected.data.latitude != null && selected.data.longitude != null
        ? [selected.data.latitude, selected.data.longitude]
        : null;
    }
    return [selected.data.latitude, selected.data.longitude];
  }, [selected]);

  const handleLocateMe = () => {
    if (!navigator.geolocation || !mapInstance) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        mapInstance.flyTo(coords, 15, { duration: 0.7 });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const toggleLayer = (key: MapLayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="card overflow-hidden shadow-[var(--shadow-card)]">
      {showHeader && (
        <div className="flex items-center justify-between gap-2 bg-navy px-4 py-2.5 text-white">
          <span className="text-[14px] font-semibold">Interactive Disaster Map</span>
          {headerAction}
        </div>
      )}

      <div className={cn('relative w-full', heightClass)}>
        <MapContainer
          center={MATI_CENTER}
          zoom={13}
          zoomControl={false}
          className="h-full w-full z-0"
          scrollWheelZoom
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController focusPoint={focusPoint} onReady={setMapInstance} />

          {/* Affected area polygons */}
          {layers.areas &&
            areas.map((area) => {
              const ring = area.boundary?.coordinates?.[0];
              if (!ring || ring.length < 3) return null;
              const latLngs: [number, number][] = ring.map(([lng, lat]) => [lat, lng]);
              return (
                <Polygon
                  key={`poly-${area.id}`}
                  positions={latLngs}
                  pathOptions={polygonStyle(area)}
                  eventHandlers={{ click: () => onSelect?.({ kind: 'area', data: area }) }}
                />
              );
            })}

          {/* Affected area markers */}
          {layers.areas &&
            areas.map((area) => (
              <Marker
                key={`area-${area.id}`}
                position={[area.latitude, area.longitude]}
                icon={createCategoryIcon('areas', selected?.kind === 'area' && selected.data.id === area.id)}
                eventHandlers={{ click: () => onSelect?.({ kind: 'area', data: area }) }}
              />
            ))}

          {/* Evacuation centers */}
          {layers.centers &&
            centers.map((center) => (
              <Marker
                key={`center-${center.id}`}
                position={[center.latitude, center.longitude]}
                icon={createCategoryIcon('centers', selected?.kind === 'center' && selected.data.id === center.id)}
                eventHandlers={{ click: () => onSelect?.({ kind: 'center', data: center }) }}
              />
            ))}

          {/* Relief resource markers (offset slightly if center also shown) */}
          {layers.relief &&
            centers
              .filter((c) => reliefCenterIds.has(c.id))
              .map((center) => (
                <Marker
                  key={`relief-${center.id}`}
                  position={[center.latitude + 0.0022, center.longitude + 0.0022]}
                  icon={createCategoryIcon('relief', selected?.kind === 'center' && selected.data.id === center.id)}
                  eventHandlers={{ click: () => onSelect?.({ kind: 'center', data: center }) }}
                />
              ))}

          {/* Food stores */}
          {layers.food &&
            foodStores.map((store) => (
              <Marker
                key={`food-${store.id}`}
                position={[store.latitude, store.longitude]}
                icon={createCategoryIcon('food', selected?.kind === 'store' && selected.data.id === store.id)}
                eventHandlers={{ click: () => onSelect?.({ kind: 'store', data: store }) }}
              />
            ))}

          {/* Water stations */}
          {layers.water &&
            waterStores.map((store) => (
              <Marker
                key={`water-${store.id}`}
                position={[store.latitude, store.longitude]}
                icon={createCategoryIcon('water', selected?.kind === 'store' && selected.data.id === store.id)}
                eventHandlers={{ click: () => onSelect?.({ kind: 'store', data: store }) }}
              />
            ))}

          {/* Community reports */}
          {layers.reports &&
            reports
              .filter((r) => r.latitude != null && r.longitude != null)
              .map((report) => (
                <Marker
                  key={`report-${report.id}`}
                  position={[report.latitude!, report.longitude!]}
                  icon={createCategoryIcon('reports', selected?.kind === 'report' && selected.data.id === report.id)}
                  eventHandlers={{ click: () => onSelect?.({ kind: 'report', data: report }) }}
                />
              ))}

          {/* User GPS location dot */}
          {userCoords && (
            <Marker
              position={userCoords}
              icon={L.divIcon({
                className: 'evac-marker',
                iconSize: [18, 18],
                iconAnchor: [9, 9],
                html: '<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,0.28);"></div>',
              })}
            />
          )}
        </MapContainer>

        {/* Left floating zoom + locate controls (matches Figma) */}
        <div className="pointer-events-auto absolute top-3 left-3 z-[400] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => mapInstance?.zoomIn()}
            className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink shadow-sm hover:bg-bg cursor-pointer"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mapInstance?.zoomOut()}
            className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink shadow-sm hover:bg-bg cursor-pointer"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink shadow-sm hover:bg-bg cursor-pointer disabled:opacity-60"
            aria-label="Center on my location"
            title="Use my current location"
          >
            <Crosshair className={cn('h-4 w-4', locating && 'animate-spin text-info')} />
          </button>
        </div>

        {/* Top-right Layers toggle */}
        <div className="pointer-events-auto absolute top-3 right-3 z-[400]">
          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 py-2 text-[12px] font-semibold text-ink shadow-sm hover:bg-bg cursor-pointer"
            aria-expanded={layersOpen}
          >
            <Layers className="h-4 w-4" />
            <span className="hidden sm:inline">Layers</span>
          </button>

          {layersOpen && (
            <div className="mt-1.5 w-52 rounded-[10px] border border-line bg-surface p-2.5 shadow-[var(--shadow-pop)]">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">Map layers</p>
              <div className="flex flex-col gap-1.5">
                {LAYER_LABELS.map((item) => (
                  <label key={item.key} className="flex cursor-pointer items-center gap-2 text-[12px] text-ink">
                    <input
                      type="checkbox"
                      checked={layers[item.key]}
                      onChange={() => toggleLayer(item.key)}
                      className="h-3.5 w-3.5 rounded accent-navy"
                    />
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                    <span className="truncate">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom-left disclaimer pill */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] max-w-[60%]">
          <span className="inline-block rounded-[6px] border border-line/80 bg-surface/95 px-2 py-1 text-[10px] font-medium text-ink shadow-xs">
            Mati City · Sample/illustrative data not for navigation
          </span>
        </div>

        {/* Bottom-right collapsible legend */}
        <div className="pointer-events-auto absolute right-3 bottom-3 z-[400]">
          <div className="rounded-[10px] border border-line bg-surface/95 px-2.5 py-2 shadow-sm">
            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-[11px] font-semibold text-ink cursor-pointer"
            >
              <span>Legend</span>
              {legendOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            </button>
            {legendOpen && (
              <div className="mt-1.5 flex flex-col gap-1">
                {LAYER_LABELS.map((item) => (
                  <div key={item.key} className="flex items-center gap-1.5 text-[11px] text-ink">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import {
  getAffectedAreas,
  getCenterSupplyStatus,
  getCommunityReports,
  getEvacuationCenters,
  getStores,
} from '../services/supabase/dataService';
import type {
  AffectedArea,
  CenterSupplyStatus,
  CommunityReport,
  EvacuationCenter,
  Store,
} from '../types/models';

export interface MapDataset {
  centers: EvacuationCenter[];
  stores: Store[];
  areas: AffectedArea[];
  supplies: CenterSupplyStatus[];
  reports: CommunityReport[];
  loading: boolean;
  error: string | null;
  isStale: boolean;
  cachedAt: string | null;
  reload: () => Promise<void>;
}

export function useMapData(includeReports = false): MapDataset {
  const [centers, setCenters] = useState<EvacuationCenter[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [areas, setAreas] = useState<AffectedArea[]>([]);
  const [supplies, setSupplies] = useState<CenterSupplyStatus[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, sRes, aRes, supRes, repRes] = await Promise.all([
        getEvacuationCenters(),
        getStores(),
        getAffectedAreas(),
        getCenterSupplyStatus(),
        includeReports ? getCommunityReports().catch(() => []) : Promise.resolve([]),
      ]);
      setCenters(cRes.data);
      setStores(sRes.data);
      setAreas(aRes.data);
      setSupplies(supRes.data);
      setReports(repRes);
      setIsStale(cRes.isStale || sRes.isStale || aRes.isStale);
      setCachedAt(cRes.cachedAt ?? sRes.cachedAt ?? aRes.cachedAt ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load map locations.');
    } finally {
      setLoading(false);
    }
  }, [includeReports]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { centers, stores, areas, supplies, reports, loading, error, isStale, cachedAt, reload };
}

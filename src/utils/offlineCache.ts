// Offline cache helper for public read-only data (Phase 15: honest offline behavior).
// Stores cached snapshots with timestamps so UI can clearly display a stale-data indicator.

interface CacheEnvelope<T> {
  data: T;
  cachedAt: string;
}

const PREFIX = 'evacready_cache_v1:';

export function writeCache<T>(key: string, data: T): void {
  try {
    const payload: CacheEnvelope<T> = { data, cachedAt: new Date().toISOString() };
    localStorage.setItem(PREFIX + key, JSON.stringify(payload));
  } catch {
    // Ignore quota / private mode errors
  }
}

export function readCache<T>(key: string): CacheEnvelope<T> | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEnvelope<T>;
  } catch {
    return null;
  }
}

export interface FetchResult<T> {
  data: T;
  isStale: boolean;
  cachedAt: string | null;
}

/**
 * Fetches live data and caches it. If offline or network fails, falls back to
 * cached data with `isStale: true` so the UI can show a clear stale-data banner.
 */
export async function withOfflineCache<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
  fallbackValue: T,
): Promise<FetchResult<T>> {
  try {
    const data = await fetcher();
    writeCache(cacheKey, data);
    return { data, isStale: false, cachedAt: null };
  } catch (err) {
    const cached = readCache<T>(cacheKey);
    if (cached) {
      return { data: cached.data, isStale: true, cachedAt: cached.cachedAt };
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { data: fallbackValue, isStale: true, cachedAt: null };
    }
    throw err;
  }
}

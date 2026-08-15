/**
 * useOfflineData — Offline Data Caching Hook
 *
 * Caches API data in localStorage so the app works offline.
 *
 * HOW IT WORKS:
 * 1. On mount: try to fetch fresh data from the API
 * 2. If API succeeds: cache the data in localStorage
 * 3. If API fails: use cached data from localStorage
 * 4. Provides an `isUsingCachedData` flag for UI indicators
 *
 * USAGE:
 *   const { data, isLoading, isUsingCachedData } = useOfflineData("contacts", fetchFn);
 */

import { useState, useEffect, useCallback } from "react";

const CACHE_PREFIX = "aegis_cache_";

interface UseOfflineDataResult<T> {
  data: T | null;
  isLoading: boolean;
  isUsingCachedData: boolean;
  refetch: () => Promise<void>;
  error: string | null;
}

export function useOfflineData<T>(
  key: string,
  fetchFn: () => Promise<T | null>,
  defaultValue: T | null = null,
): UseOfflineDataResult<T> {
  const [data, setData] = useState<T | null>(defaultValue);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingCachedData, setIsUsingCachedData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cacheKey = CACHE_PREFIX + key;

  // Load from cache
  const loadFromCache = useCallback((): T | null => {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        return parsed.data;
      }
    } catch {
      // Cache corrupted — ignore
    }
    return null;
  }, [cacheKey]);

  // Save to cache
  const saveToCache = useCallback(
    (value: T) => {
      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({
            data: value,
            timestamp: Date.now(),
          })
        );
      } catch {
        // localStorage full or unavailable — silently fail
      }
    },
    [cacheKey]
  );

  // Fetch data
  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const freshData = await fetchFn();

      if (freshData !== null) {
        // API succeeded — use fresh data and update cache
        setData(freshData);
        saveToCache(freshData);
        setIsUsingCachedData(false);
      } else {
        // API returned null — try cache
        const cached = loadFromCache();
        if (cached) {
          setData(cached);
          setIsUsingCachedData(true);
        } else if (defaultValue) {
          setData(defaultValue);
          setIsUsingCachedData(true);
        }
        setError("Could not reach server. Using cached data.");
      }
    } catch {
      // Network error — try cache
      const cached = loadFromCache();
      if (cached) {
        setData(cached);
        setIsUsingCachedData(true);
        setError("Offline. Using cached data.");
      } else {
        setError("Offline and no cached data available.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn, loadFromCache, saveToCache, defaultValue]);

  // Fetch on mount
  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, isUsingCachedData, refetch, error };
}

/**
 * Cache knowledge base procedures for fully offline access.
 * Call this once when the app loads.
 */
export function cacheKnowledgeBase(procedures: unknown[], emergencyNumbers: string[]) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + "knowledge_procedures",
      JSON.stringify({ data: procedures, timestamp: Date.now() })
    );
    localStorage.setItem(
      CACHE_PREFIX + "emergency_numbers",
      JSON.stringify({ data: emergencyNumbers, timestamp: Date.now() })
    );
  } catch {
    // Silently fail
  }
}

/**
 * Get cached knowledge procedures (for offline use).
 */
export function getCachedKnowledge(): { procedures: unknown[]; emergencyNumbers: string[] } | null {
  try {
    const procs = localStorage.getItem(CACHE_PREFIX + "knowledge_procedures");
    const nums = localStorage.getItem(CACHE_PREFIX + "emergency_numbers");
    if (procs && nums) {
      return {
        procedures: JSON.parse(procs).data,
        emergencyNumbers: JSON.parse(nums).data,
      };
    }
  } catch {
    // Cache corrupted
  }
  return null;
}

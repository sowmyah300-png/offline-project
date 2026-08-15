/**
 * useNetworkStatus — Network connectivity tracking hook
 *
 * Tracks 4 states:
 * - ONLINE: Backend is reachable
 * - SYNCING: Reconnected, replaying offline queue
 * - OFFLINE: No network connectivity
 * - LOCAL_MODE: Network exists but backend is unreachable
 *
 * Uses navigator.onLine + periodic health checks.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { checkApiHealth } from "@/api/client";

export type NetworkState = "ONLINE" | "SYNCING" | "OFFLINE" | "LOCAL_MODE";

interface NetworkStatus {
  state: NetworkState;
  isOnline: boolean;
  lastSyncTime: string | null;
}

const HEALTH_CHECK_INTERVAL = 30_000; // 30 seconds

export function useNetworkStatus(): NetworkStatus {
  const [state, setState] = useState<NetworkState>(
    navigator.onLine ? "ONLINE" : "OFFLINE"
  );
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(
    localStorage.getItem("aegis_last_sync")
  );
  const prevOnline = useRef(navigator.onLine);

  const checkHealth = useCallback(async () => {
    if (!navigator.onLine) {
      setState("OFFLINE");
      return;
    }

    try {
      const healthy = await checkApiHealth();
      if (healthy) {
        // If we were offline before, briefly show SYNCING
        if (!prevOnline.current || state === "OFFLINE" || state === "LOCAL_MODE") {
          setState("SYNCING");
          const now = new Date().toISOString();
          setLastSyncTime(now);
          localStorage.setItem("aegis_last_sync", now);
          // Transition to ONLINE after brief sync period
          setTimeout(() => setState("ONLINE"), 2000);
        } else {
          setState("ONLINE");
        }
        prevOnline.current = true;
      } else {
        setState("LOCAL_MODE");
        prevOnline.current = false;
      }
    } catch {
      setState("LOCAL_MODE");
      prevOnline.current = false;
    }
  }, [state]);

  useEffect(() => {
    // Initial check
    checkHealth();

    // Listen for online/offline events
    const handleOnline = () => checkHealth();
    const handleOffline = () => {
      setState("OFFLINE");
      prevOnline.current = false;
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Periodic health check
    const interval = setInterval(checkHealth, HEALTH_CHECK_INTERVAL);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, [checkHealth]);

  return {
    state,
    isOnline: state === "ONLINE" || state === "SYNCING",
    lastSyncTime,
  };
}

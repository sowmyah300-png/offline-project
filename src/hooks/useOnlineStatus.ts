/**
 * useOnlineStatus.ts — Browser Online/Offline Detection
 *
 * Uses the browser's navigator.onLine API to detect connectivity.
 * Updates automatically when the network status changes.
 *
 * Usage:
 *   const isOnline = useOnlineStatus();
 *   // isOnline is true when the browser has internet, false when offline
 */

import { useState, useEffect } from "react";

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Cleanup: remove listeners when component unmounts
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

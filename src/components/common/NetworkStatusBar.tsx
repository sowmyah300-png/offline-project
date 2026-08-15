/**
 * NetworkStatusBar — Connection status indicator
 *
 * Shows a slim animated bar at the top of the app:
 * - ONLINE: Hidden (clean look)
 * - SYNCING: Amber bar with animation
 * - OFFLINE: Red pulse bar
 * - LOCAL_MODE: Blue bar
 */

import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff, RefreshCw, Database } from "lucide-react";
import { useNetworkStatus, type NetworkState } from "@/hooks/useNetworkStatus";

const statusConfig: Record<NetworkState, {
  icon: typeof Wifi; label: string; color: string; bg: string; show: boolean;
}> = {
  ONLINE: {
    icon: Wifi, label: "Connected", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", show: false,
  },
  SYNCING: {
    icon: RefreshCw, label: "Syncing data...", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", show: true,
  },
  OFFLINE: {
    icon: WifiOff, label: "You're offline — using cached data", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", show: true,
  },
  LOCAL_MODE: {
    icon: Database, label: "Server unreachable — local mode", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", show: true,
  },
};

export function NetworkStatusBar() {
  const { state } = useNetworkStatus();
  const cfg = statusConfig[state];

  return (
    <AnimatePresence>
      {cfg.show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`border-b ${cfg.bg} overflow-hidden`}
        >
          <div className="flex items-center justify-center gap-2 py-1.5 px-4">
            <cfg.icon className={`w-3.5 h-3.5 ${cfg.color} ${state === "SYNCING" ? "animate-spin" : ""}`} />
            <span className={`text-xs font-medium ${cfg.color}`}>
              {cfg.label}
            </span>
            {state === "OFFLINE" && (
              <span className="relative flex h-2 w-2 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

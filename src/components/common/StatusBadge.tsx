/**
 * StatusBadge — Color-coded status indicator chip
 */

import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "good" | "warning" | "critical" | string;
  label?: string;
  size?: "sm" | "md";
}

const statusStyles = {
  good: "bg-neon-green/15 text-neon-green border-neon-green/30",
  warning: "bg-amber-warning/15 text-amber-warning border-amber-warning/30",
  critical: "bg-red-critical/15 text-red-critical border-red-critical/30",
  // Fallback for custom labels
  default: "bg-white/10 text-white/70 border-white/20",
};

const statusLabels: Record<string, string> = {
  good: "Good",
  warning: "Warning",
  critical: "Critical",
  valid: "Valid",
  expiring_soon: "Expiring Soon",
  expired: "Expired",
  online: "Online",
  offline: "Offline",
  available: "Available",
  limited: "Limited",
  none: "None",
};

export function StatusBadge({ status, label, size = "sm" }: StatusBadgeProps) {
  // Determine visual style
  const style =
    status === "good" || status === "valid" || status === "online" || status === "available"
      ? statusStyles.good
      : status === "warning" || status === "expiring_soon" || status === "limited"
      ? statusStyles.warning
      : status === "critical" || status === "expired" || status === "offline" || status === "none"
      ? statusStyles.critical
      : statusStyles.default;

  const displayLabel = label || statusLabels[status] || status;

  return (
    <span
      className={cn(
        "inline-flex items-center border rounded-full font-medium uppercase tracking-wider",
        style,
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
      )}
    >
      {displayLabel}
    </span>
  );
}

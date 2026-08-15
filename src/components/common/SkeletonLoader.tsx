/**
 * SkeletonLoader — Shimmer loading placeholders
 *
 * Provides skeleton variants for cards, text, charts, and avatars.
 * Uses CSS animation for the shimmer effect.
 */

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

/** Base skeleton block with shimmer */
export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-white/[0.06]",
        className
      )}
      style={style}
    />
  );
}

/** Skeleton for a full GlassCard */
export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div className={cn("glass rounded-xl p-5 space-y-3", className)}>
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

/** Skeleton for a metric card (icon + value) */
export function SkeletonMetric() {
  return (
    <div className="glass rounded-xl p-5 flex items-start gap-4">
      <Skeleton className="w-11 h-11 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-2.5 w-32" />
      </div>
    </div>
  );
}

/** Skeleton for a chart area */
export function SkeletonChart({ className }: SkeletonProps) {
  return (
    <div className={cn("glass rounded-xl p-5", className)}>
      <Skeleton className="h-4 w-32 mb-4" />
      <div className="flex items-end gap-1 h-32">
        {[40, 65, 45, 80, 55, 70, 90, 60, 75, 50, 85, 65].map((h, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-sm"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Skeleton for a list of items */
export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-2.5 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

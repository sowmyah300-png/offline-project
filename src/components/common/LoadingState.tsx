/**
 * LoadingState — Skeleton/spinner for loading states
 */

import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({ message = "Loading...", className }: LoadingStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16", className)}>
      {/* Animated spinner */}
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 border-2 border-white/10 rounded-full" />
        <div className="absolute inset-0 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="text-sm text-white/40">{message}</p>
    </div>
  );
}

/**
 * Skeleton — Animated placeholder for content that's loading
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-white/5 rounded-lg animate-pulse",
        className
      )}
    />
  );
}

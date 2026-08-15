/**
 * ProgressRing — Animated circular progress indicator (SVG)
 *
 * Used for the Home Resilience Score on the dashboard.
 * The ring fills up based on the value (0-100).
 */

import { useEffect, useState } from "react";

interface ProgressRingProps {
  value: number;       // 0-100
  size?: number;       // Width/height in pixels
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({
  value,
  size = 180,
  strokeWidth = 8,
  label,
  sublabel,
}: ProgressRingProps) {
  const [animatedValue, setAnimatedValue] = useState(0);

  // Animate from 0 to the target value on mount
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 100);
    return () => clearTimeout(timer);
  }, [value]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  // Color based on value
  const color =
    value >= 70 ? "#22c55e" : value >= 50 ? "#f59e0b" : value >= 30 ? "#f97316" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background circle (track) */}
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={strokeWidth}
          />
          {/* Foreground circle (progress) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1.5s ease-out",
              filter: `drop-shadow(0 0 6px ${color}40)`,
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{value}</span>
          <span className="text-xs text-white/50">/ 100</span>
        </div>
      </div>

      {label && <p className="text-sm font-medium text-white/80">{label}</p>}
      {sublabel && <p className="text-xs text-white/40">{sublabel}</p>}
    </div>
  );
}

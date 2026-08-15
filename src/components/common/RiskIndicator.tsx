/**
 * RiskIndicator — Visual risk level display
 */

import { cn } from "@/lib/utils";
import { AlertTriangle, ShieldCheck, ShieldAlert, ShieldOff } from "lucide-react";

interface RiskIndicatorProps {
  level: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  score?: number;
  size?: "sm" | "lg";
}

const riskConfig = {
  CRITICAL: { color: "text-red-critical", bg: "bg-red-critical/15", border: "border-red-critical/30", icon: ShieldOff },
  HIGH: { color: "text-amber-warning", bg: "bg-amber-warning/15", border: "border-amber-warning/30", icon: ShieldAlert },
  MODERATE: { color: "text-yellow-400", bg: "bg-yellow-400/15", border: "border-yellow-400/30", icon: AlertTriangle },
  LOW: { color: "text-neon-green", bg: "bg-neon-green/15", border: "border-neon-green/30", icon: ShieldCheck },
};

export function RiskIndicator({ level, score, size = "sm" }: RiskIndicatorProps) {
  const config = riskConfig[level as keyof typeof riskConfig] || riskConfig.MODERATE;
  const Icon = config.icon;

  if (size === "lg") {
    return (
      <div className={cn("flex flex-col items-center gap-3 p-6 rounded-xl border", config.bg, config.border)}>
        <Icon className={cn("w-10 h-10", config.color)} />
        <span className={cn("text-2xl font-bold", config.color)}>{level}</span>
        {score !== undefined && (
          <span className="text-white/50 text-sm">Risk Score: {score}/100</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border", config.bg, config.border)}>
      <Icon className={cn("w-3.5 h-3.5", config.color)} />
      <span className={cn("text-xs font-semibold", config.color)}>{level}</span>
    </div>
  );
}

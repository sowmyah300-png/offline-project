/**
 * GlassCard — Glassmorphism card component
 *
 * The primary visual building block of AEGIS.
 * Provides a translucent card with blur backdrop and subtle border.
 *
 * Props:
 * - hover: adds a glow effect on hover (default: false)
 * - glow: color of the glow effect ("cyan" | "purple" | "pink" | "green")
 * - className: additional Tailwind classes
 */

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: "cyan" | "purple" | "pink" | "green";
  onClick?: () => void;
}

const glowMap = {
  cyan: "hover:shadow-glow-cyan hover:border-neon-cyan/30",
  purple: "hover:shadow-glow-purple hover:border-electric-purple/30",
  pink: "hover:shadow-glow-pink hover:border-magenta-pink/30",
  green: "hover:shadow-glow-green hover:border-neon-green/30",
};

export function GlassCard({ children, className, hover = false, glow = "cyan", onClick }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6",
        hover && "transition-all duration-300 cursor-pointer hover:bg-white/[0.08]",
        hover && glowMap[glow],
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

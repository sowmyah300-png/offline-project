/**
 * NeonButton — Styled button with gradient and glow effects
 */

import { type ReactNode, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

const variants = {
  primary:
    "bg-gradient-to-r from-neon-cyan to-electric-purple text-white hover:shadow-glow-cyan hover:brightness-110",
  secondary:
    "bg-white/5 border border-white/20 text-white hover:bg-white/10 hover:border-neon-cyan/30",
  danger:
    "bg-red-critical/20 border border-red-critical/30 text-red-critical hover:bg-red-critical/30",
  ghost:
    "text-white/70 hover:text-white hover:bg-white/5",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-lg",
  lg: "px-8 py-3.5 text-base rounded-xl",
};

export function NeonButton({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  disabled,
  ...props
}: NeonButtonProps) {
  return (
    <button
      className={cn(
        "font-medium transition-all duration-300 inline-flex items-center justify-center gap-2",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * utils.ts — Utility Functions
 *
 * cn() merges Tailwind CSS classes intelligently.
 * It combines clsx (for conditional classes) with tailwind-merge
 * (which resolves conflicting Tailwind classes — e.g., "p-2 p-4" → "p-4").
 *
 * Usage:
 *   cn("p-4 text-white", isActive && "bg-blue-500", className)
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

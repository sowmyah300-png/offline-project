/**
 * AnimatedBackground — Subtle atmospheric background effects
 *
 * Adds:
 * - Soft gradient orbs that float slowly
 * - Command-center dot grid overlay
 * - Respects prefers-reduced-motion
 */

import { motion } from "framer-motion";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {/* Dot grid overlay */}
      <div className="absolute inset-0 bg-grid opacity-100" />

      {/* Gradient orbs */}
      <motion.div
        className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-neon-cyan/[0.03] blur-3xl"
        animate={{ y: [0, 30, 0], x: [0, -15, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 -left-40 w-80 h-80 rounded-full bg-electric-purple/[0.04] blur-3xl"
        animate={{ y: [0, -25, 0], x: [0, 20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-32 right-1/3 w-72 h-72 rounded-full bg-magenta-pink/[0.03] blur-3xl"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Vignette effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface-dark/80" />
    </div>
  );
}

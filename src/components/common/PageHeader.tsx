/**
 * PageHeader — Consistent page title + subtitle layout
 */

import { motion } from "framer-motion";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export function PageHeader({ title, subtitle, icon }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8"
    >
      <div className="flex items-center gap-3 mb-2">
        {icon && <span className="text-neon-cyan">{icon}</span>}
        <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
      </div>
      {subtitle && (
        <p className="text-white/50 text-sm md:text-base ml-0 md:ml-10">{subtitle}</p>
      )}
    </motion.div>
  );
}

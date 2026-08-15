/**
 * Sidebar — Dashboard navigation sidebar
 *
 * Shows navigation links for all dashboard pages.
 * On mobile, this is a slide-out overlay.
 * On desktop, it's a fixed sidebar.
 */

import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, AlertTriangle, Package, Database, FileText,
  Users, Bot, Clock, Settings, LogOut, X, Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Navigation items — each maps to a page
const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/survival-mode", label: "Survival Mode", icon: AlertTriangle },
  { to: "/survival-packs", label: "Survival Packs", icon: Package },
  { to: "/resources", label: "Resources", icon: Database },
  { to: "/documents", label: "Documents", icon: FileText },
  { to: "/contacts", label: "Emergency Contacts", icon: Users },
  { to: "/copilot", label: "AI Copilot", icon: Bot },
  { to: "/history", label: "History", icon: Clock },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo (mobile only — desktop logo is in TopBar) */}
      <div className="flex items-center justify-between p-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-neon-cyan" />
          <span className="text-lg font-bold text-white">AEGIS</span>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              )
            }
          >
            <item.icon className="w-4.5 h-4.5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout button */}
      <div className="p-3 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-critical/70 hover:text-red-critical hover:bg-red-critical/10 transition-all"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — always visible on lg+ screens */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 lg:top-16 bg-surface-dark/50 border-r border-white/5">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar — slides in from the left */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-surface-dark border-r border-white/10 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * TopBar — Dashboard top navigation bar
 *
 * Shows: AEGIS logo, online/offline status, notification bell, user avatar.
 * On mobile, includes a hamburger menu button to toggle the sidebar.
 */

import { Bell, Menu, Shield, Wifi, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useAuth } from "@/hooks/useAuth";

interface TopBarProps {
  onMenuToggle: () => void;
}

export function TopBar({ onMenuToggle }: TopBarProps) {
  const isOnline = useOnlineStatus();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface-dark/80 backdrop-blur-lg border-b border-white/5">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* Left: Menu button (mobile) + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-neon-cyan" />
            <span className="text-lg font-bold text-white">
              AEGIS
            </span>
          </div>
        </div>

        {/* Right: Status + Notifications + User */}
        <div className="flex items-center gap-3">
          {/* Online/Offline status */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-neon-green" />
                <span className="text-xs text-neon-green font-medium hidden sm:inline">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-warning" />
                <span className="text-xs text-amber-warning font-medium hidden sm:inline">Offline</span>
              </>
            )}
          </div>

          {/* Notification bell */}
          <button className="relative p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors">
            <Bell className="w-5 h-5" />
            {/* Notification dot */}
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-cyan rounded-full" />
          </button>

          {/* User avatar */}
          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-electric-purple flex items-center justify-center">
              <span className="text-xs font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </span>
            </div>
            <span className="text-sm text-white/70 hidden md:inline">{user?.name || "User"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

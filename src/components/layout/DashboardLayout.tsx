/**
 * DashboardLayout — Main layout wrapper for all dashboard pages
 *
 * Provides:
 * - TopBar (always visible)
 * - Sidebar (desktop: fixed, mobile: slide-out)
 * - Content area with proper padding
 * - Animated background
 * - Toast notification provider
 */

import { useState } from "react";
import { Outlet } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { AnimatedBackground } from "@/components/common/AnimatedBackground";
import { ToastProvider } from "@/components/common/Toast";
import { NetworkStatusBar } from "@/components/common/NetworkStatusBar";

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface-dark">
        <AnimatedBackground />
        <TopBar onMenuToggle={() => setSidebarOpen(true)} />
        <NetworkStatusBar />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main content area — offset by sidebar width on desktop */}
        <main className="lg:pl-60">
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}

/**
 * App.tsx — Main Application Router
 *
 * ROUTE STRUCTURE:
 * - Public routes: Landing, Login, Signup, 404
 * - Protected routes: All dashboard pages (redirect to /login if not authenticated)
 * - DashboardLayout wraps all protected pages (provides Sidebar + TopBar)
 *
 * Phase 4: Lazy-loaded routes for better performance + Suspense fallback
 */

import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/hooks/useAuth";

// Layout (always loaded — it's the shell)
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Pages — lazy-loaded for code splitting
const LandingPage = lazy(() => import("@/pages/LandingPage").then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import("@/pages/LoginPage").then(m => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import("@/pages/SignupPage").then(m => ({ default: m.SignupPage })));
const DashboardPage = lazy(() => import("@/pages/DashboardPage").then(m => ({ default: m.DashboardPage })));
const SurvivalModePage = lazy(() => import("@/pages/SurvivalModePage").then(m => ({ default: m.SurvivalModePage })));
const SurvivalPacksPage = lazy(() => import("@/pages/SurvivalPacksPage").then(m => ({ default: m.SurvivalPacksPage })));
const ResourceCenterPage = lazy(() => import("@/pages/ResourceCenterPage").then(m => ({ default: m.ResourceCenterPage })));
const EmergencyContactsPage = lazy(() => import("@/pages/EmergencyContactsPage").then(m => ({ default: m.EmergencyContactsPage })));
const DocumentVaultPage = lazy(() => import("@/pages/DocumentVaultPage").then(m => ({ default: m.DocumentVaultPage })));
const AICopilotPage = lazy(() => import("@/pages/AICopilotPage").then(m => ({ default: m.AICopilotPage })));
const ActivityHistoryPage = lazy(() => import("@/pages/ActivityHistoryPage").then(m => ({ default: m.ActivityHistoryPage })));
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then(m => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));

/** Loading spinner shown while lazy chunks load */
function PageLoader() {
  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-white/30">Loading...</p>
      </div>
    </div>
  );
}

/**
 * ProtectedRoute — Redirects to /login if the user is not authenticated.
 */
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <DashboardLayout />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Protected routes — all wrapped in DashboardLayout */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/survival-mode" element={<SurvivalModePage />} />
                <Route path="/survival-packs" element={<SurvivalPacksPage />} />
                <Route path="/resources" element={<ResourceCenterPage />} />
                <Route path="/documents" element={<DocumentVaultPage />} />
                <Route path="/contacts" element={<EmergencyContactsPage />} />
                <Route path="/copilot" element={<AICopilotPage />} />
                <Route path="/history" element={<ActivityHistoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* 404 catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

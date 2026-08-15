/**
 * SettingsPage — User preferences and configuration
 */

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings, User, Palette, Bell, Download, ShieldCheck,
  Sliders, Moon, Sun, Smartphone, Globe, Lock,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { useAuth } from "@/hooks/useAuth";

export function SettingsPage() {
  const { user } = useAuth();

  // Frontend-only toggle states
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [offlineSync, setOfflineSync] = useState(true);
  const [autoBackup, setAutoBackup] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [language, setLanguage] = useState("english");

  return (
    <PageWrapper>
      <PageHeader
        title="Settings"
        subtitle="Manage your preferences and account."
        icon={<Settings className="w-7 h-7" />}
      />

      <div className="space-y-6 max-w-2xl">
        {/* Profile */}
        <SettingsSection title="Profile" icon={<User className="w-5 h-5" />}>
          <div className="space-y-4">
            <SettingsField label="Name">
              <input
                type="text"
                defaultValue={user?.name || "User"}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40 text-sm"
              />
            </SettingsField>
            <SettingsField label="Email">
              <input
                type="email"
                defaultValue={user?.email || "user@example.com"}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40 text-sm"
              />
            </SettingsField>
          </div>
        </SettingsSection>

        {/* Appearance */}
        <SettingsSection title="Appearance" icon={<Palette className="w-5 h-5" />}>
          <SettingsToggle
            label="Dark Mode"
            description="Use dark theme (recommended for AEGIS)"
            icon={darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            value={darkMode}
            onChange={setDarkMode}
          />
          <SettingsField label="Language">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40 text-sm"
            >
              <option value="english">English</option>
              <option value="hindi">हिंदी</option>
              <option value="kannada">ಕನ್ನಡ</option>
            </select>
          </SettingsField>
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="Notifications" icon={<Bell className="w-5 h-5" />}>
          <SettingsToggle
            label="Push Notifications"
            description="Get alerts for expiring documents and low resources"
            icon={<Smartphone className="w-4 h-4" />}
            value={notifications}
            onChange={setNotifications}
          />
        </SettingsSection>

        {/* Offline Data */}
        <SettingsSection title="Offline Data" icon={<Download className="w-5 h-5" />}>
          <SettingsToggle
            label="Auto Sync"
            description="Automatically sync data when online"
            icon={<Globe className="w-4 h-4" />}
            value={offlineSync}
            onChange={setOfflineSync}
          />
          <SettingsToggle
            label="Auto Backup"
            description="Backup documents and packs automatically"
            icon={<Download className="w-4 h-4" />}
            value={autoBackup}
            onChange={setAutoBackup}
          />
        </SettingsSection>

        {/* Security */}
        <SettingsSection title="Security" icon={<ShieldCheck className="w-5 h-5" />}>
          <SettingsToggle
            label="Biometric Lock"
            description="Use fingerprint or face to unlock AEGIS"
            icon={<Lock className="w-4 h-4" />}
            value={biometric}
            onChange={setBiometric}
          />
          <SettingsField label="Change Password">
            <button className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors">
              Update Password
            </button>
          </SettingsField>
        </SettingsSection>

        {/* Preferences */}
        <SettingsSection title="Preferences" icon={<Sliders className="w-5 h-5" />}>
          <SettingsField label="Default Currency">
            <select
              defaultValue="INR"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40 text-sm"
            >
              <option value="INR">₹ INR (Indian Rupee)</option>
              <option value="USD">$ USD (US Dollar)</option>
              <option value="EUR">€ EUR (Euro)</option>
            </select>
          </SettingsField>
        </SettingsSection>

        <p className="text-xs text-white/20 text-center pb-8">
          Settings are stored locally. Backend sync coming in a future update.
        </p>
      </div>
    </PageWrapper>
  );
}

// ── Helper Components ──

function SettingsSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard>
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/5">
          <span className="text-neon-cyan">{icon}</span>
          <h2 className="font-semibold">{title}</h2>
        </div>
        <div className="space-y-4">{children}</div>
      </GlassCard>
    </motion.div>
  );
}

function SettingsField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm text-white/50 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function SettingsToggle({
  label,
  description,
  icon,
  value,
  onChange,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-white/40">{icon}</span>
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-white/30">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
          value ? "bg-neon-cyan" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
            value ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

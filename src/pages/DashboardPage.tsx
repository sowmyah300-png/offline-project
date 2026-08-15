/**
 * DashboardPage — Command-Center Overview
 *
 * Phase 4: Real data from API with beautiful charts and status indicators.
 *
 * Sections:
 * 1. Resilience Score (animated ring + breakdown)
 * 2. Resource Health (live status cards)
 * 3. Risk Overview (area chart of recent events)
 * 4. Quick Actions (survival mode, copilot, contacts)
 * 5. Recent Events (timeline)
 * 6. Document Alerts (expiry warnings)
 * 7. Contact + Pack Status (readiness indicators)
 * 8. AI Activity (copilot status)
 */

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Battery, Wifi, WifiOff, Wallet, FileText, Users, Compass,
  Shield, AlertTriangle, Bot, Package, Clock, ChevronRight,
  Zap, TrendingUp, Activity,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { GlassCard } from "@/components/common/GlassCard";
import { ProgressRing } from "@/components/common/ProgressRing";
import { StatusBadge } from "@/components/common/StatusBadge";
import { NeonButton } from "@/components/common/NeonButton";
import { SkeletonMetric, SkeletonChart } from "@/components/common/SkeletonLoader";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { EmergencyContact, Document, SurvivalPack, SurvivalResult, ActivityEntry } from "@/types";

// Animation stagger
const stagger = (i: number) => ({
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } },
});

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Real data from API
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [packs, setPacks] = useState<SurvivalPack[]>([]);
  const [events, setEvents] = useState<SurvivalResult[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [aiAvailable, setAiAvailable] = useState(false);

  // Fetch all data on mount
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const [c, d, p, e, a, ai] = await Promise.all([
        api.getContacts(user.id),
        api.getDocuments(user.id),
        api.getUserPacks(user.id),
        api.getSurvivalHistory(user.id),
        api.getActivityHistory(user.id),
        api.checkAiStatus(),
      ]);
      if (c && Array.isArray(c)) setContacts(c as EmergencyContact[]);
      if (d && Array.isArray(d)) setDocuments(d as Document[]);
      if (p && Array.isArray(p)) setPacks(p as SurvivalPack[]);
      if (e && Array.isArray(e)) setEvents(e as SurvivalResult[]);
      if (a && Array.isArray(a)) setActivities(a as ActivityEntry[]);
      if (ai) setAiAvailable(ai.ai_available);
      setLoading(false);
    };
    load();
  }, [user]);

  // ── Computed Metrics ──

  const resilience = useMemo(() => {
    let score = 0;
    let max = 0;

    // Contacts (max 25)
    max += 25;
    score += Math.min(contacts.length * 5, 25);

    // Documents (max 25)
    max += 25;
    const validDocs = documents.filter((d) => d.status === "valid").length;
    score += Math.min(validDocs * 5, 25);

    // Packs (max 25)
    max += 25;
    const offlinePacks = packs.filter((p) => p.is_offline_available).length;
    score += Math.min(offlinePacks * 8, 25);

    // Events / preparedness (max 25)
    max += 25;
    score += Math.min(events.length * 5, 25);

    return max > 0 ? Math.round((score / max) * 100) : 0;
  }, [contacts, documents, packs, events]);

  const expiringDocs = documents.filter((d) => {
    if (!d.expiry_date) return false;
    const diff = (new Date(d.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  });

  const expiredDocs = documents.filter((d) => d.status === "expired");

  // Chart data from survival events
  const chartData = useMemo(() => {
    if (events.length === 0) {
      // Mock data for empty state
      return [
        { name: "Mon", score: 65 }, { name: "Tue", score: 72 },
        { name: "Wed", score: 58 }, { name: "Thu", score: 80 },
        { name: "Fri", score: 75 }, { name: "Sat", score: 85 },
        { name: "Sun", score: 78 },
      ];
    }
    return events.slice(-7).map((e, i) => ({
      name: new Date(e.created_at).toLocaleDateString("en-IN", { weekday: "short" }),
      score: e.risk_score,
    }));
  }, [events]);

  // Readiness breakdown for radial chart
  const readinessData = [
    { name: "Contacts", value: Math.min(contacts.length * 20, 100), fill: "#00f0ff" },
    { name: "Documents", value: documents.length > 0 ? Math.round((documents.filter(d => d.status === "valid").length / Math.max(documents.length, 1)) * 100) : 0, fill: "#8b5cf6" },
    { name: "Packs", value: packs.length > 0 ? Math.round((packs.filter(p => p.is_offline_available).length / Math.max(packs.length, 1)) * 100) : 0, fill: "#22c55e" },
  ];

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-white/40 text-sm mt-1">
            Your offline resilience command center
          </p>
        </div>
        <div className="flex items-center gap-2">
          {aiAvailable ? (
            <StatusBadge status="good" label="AI Online" size="md" />
          ) : (
            <StatusBadge status="warning" label="Offline Mode" size="md" />
          )}
        </div>
      </div>

      {loading ? (
        // ── Skeleton Loading State ──
        <div className="space-y-6">
          <SkeletonChart className="h-48" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonMetric key={i} />)}
          </div>
        </div>
      ) : (
        <motion.div initial="hidden" animate="visible" className="space-y-6">

          {/* ── Row 1: Resilience Score + Risk Chart ── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Resilience Score */}
            <motion.div variants={stagger(0)} className="lg:col-span-2">
              <GlassCard className="flex flex-col items-center p-6 h-full">
                <ProgressRing
                  value={resilience}
                  size={160}
                  strokeWidth={10}
                  label="Resilience"
                  sublabel="Offline preparedness"
                />
                <div className="mt-4 w-full space-y-2">
                  <ReadinessBar label="Contacts" value={Math.min(contacts.length * 20, 100)} color="bg-neon-cyan" />
                  <ReadinessBar label="Documents" value={readinessData[1].value} color="bg-electric-purple" />
                  <ReadinessBar label="Packs" value={readinessData[2].value} color="bg-neon-green" />
                </div>
              </GlassCard>
            </motion.div>

            {/* Risk Score Trend */}
            <motion.div variants={stagger(1)} className="lg:col-span-3">
              <GlassCard className="p-5 h-full">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white/70">Risk Score Trend</h3>
                    <p className="text-xs text-white/30 mt-0.5">Safety score over recent analyses</p>
                  </div>
                  <TrendingUp className="w-4 h-4 text-neon-cyan" />
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,15,0.9)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                      formatter={(value: unknown) => [`${value}/100`, "Safety Score"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#00f0ff"
                      strokeWidth={2}
                      fill="url(#scoreGrad)"
                      dot={{ fill: "#00f0ff", r: 3, strokeWidth: 0 }}
                      activeDot={{ fill: "#00f0ff", r: 5, strokeWidth: 2, stroke: "#fff" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </GlassCard>
            </motion.div>
          </div>

          {/* ── Row 2: Quick Status Cards ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatusCard i={2} icon={Users} label="Contacts" value={`${contacts.length}`} status={contacts.length >= 3 ? "good" : "warning"} />
            <StatusCard i={3} icon={FileText} label="Documents" value={`${documents.filter(d => d.status === "valid").length}/${documents.length}`} status={expiredDocs.length > 0 ? "critical" : "good"} />
            <StatusCard i={4} icon={Package} label="Packs" value={`${packs.length}`} status={packs.length > 0 ? "good" : "warning"} />
            <StatusCard i={5} icon={Shield} label="Events" value={`${events.length}`} status="good" />
            <StatusCard i={6} icon={Bot} label="AI Status" value={aiAvailable ? "Online" : "Offline"} status={aiAvailable ? "good" : "warning"} />
            <StatusCard i={7} icon={Activity} label="Activities" value={`${activities.length}`} status="good" />
          </div>

          {/* ── Row 3: Quick Actions ── */}
          <motion.div variants={stagger(8)}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <QuickAction
                icon={AlertTriangle}
                label="Survival Mode"
                desc="Analyze your current situation"
                color="from-red-500/20 to-red-500/5"
                onClick={() => navigate("/survival-mode")}
              />
              <QuickAction
                icon={Bot}
                label="AI Copilot"
                desc="Get intelligent guidance"
                color="from-electric-purple/20 to-electric-purple/5"
                onClick={() => navigate("/copilot")}
              />
              <QuickAction
                icon={Users}
                label="Emergency Contacts"
                desc="Manage your safety network"
                color="from-neon-cyan/20 to-neon-cyan/5"
                onClick={() => navigate("/contacts")}
              />
            </div>
          </motion.div>

          {/* ── Row 4: Alerts + Recent Activity ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Document Alerts */}
            <motion.div variants={stagger(9)}>
              <GlassCard className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white/70">Document Alerts</h3>
                  <FileText className="w-4 h-4 text-amber-warning" />
                </div>
                {expiringDocs.length === 0 && expiredDocs.length === 0 ? (
                  <div className="text-center py-6">
                    <Shield className="w-8 h-8 text-neon-green/40 mx-auto mb-2" />
                    <p className="text-sm text-white/30">All documents are up to date</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {expiredDocs.map((doc) => (
                      <AlertRow key={doc.id} name={doc.name} label="Expired" status="critical" />
                    ))}
                    {expiringDocs.map((doc) => {
                      const days = Math.ceil((new Date(doc.expiry_date!).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                      return <AlertRow key={doc.id} name={doc.name} label={`${days}d left`} status="warning" />;
                    })}
                  </div>
                )}
              </GlassCard>
            </motion.div>

            {/* Recent Activity */}
            <motion.div variants={stagger(10)}>
              <GlassCard className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white/70">Recent Activity</h3>
                  <Clock className="w-4 h-4 text-white/30" />
                </div>
                {activities.length === 0 ? (
                  <div className="text-center py-6">
                    <Activity className="w-8 h-8 text-white/10 mx-auto mb-2" />
                    <p className="text-sm text-white/30">No activity yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activities.slice(0, 5).map((a) => (
                      <div key={a.id} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan/50 mt-2 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white/70 truncate">{a.description}</p>
                          <p className="text-[10px] text-white/25 mt-0.5">
                            {new Date(a.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {activities.length > 5 && (
                  <button
                    onClick={() => navigate("/history")}
                    className="mt-3 text-xs text-neon-cyan/60 hover:text-neon-cyan flex items-center gap-1 transition-colors"
                  >
                    View all <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </GlassCard>
            </motion.div>
          </div>

        </motion.div>
      )}
    </PageWrapper>
  );
}

// ── Helper Components ──

function StatusCard({ i, icon: Icon, label, value, status }: {
  i: number; icon: typeof Battery; label: string; value: string;
  status: "good" | "warning" | "critical";
}) {
  const colors = {
    good: "bg-neon-green/10 text-neon-green border-neon-green/20",
    warning: "bg-amber-warning/10 text-amber-warning border-amber-warning/20",
    critical: "bg-red-critical/10 text-red-critical border-red-critical/20",
  };
  return (
    <motion.div variants={stagger(i)}>
      <div className={`rounded-xl border p-3.5 transition-all hover:scale-[1.02] ${colors[status]}`}>
        <Icon className="w-4 h-4 mb-2 opacity-60" />
        <p className="text-lg font-bold">{value}</p>
        <p className="text-[10px] opacity-50 uppercase tracking-wider mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

function QuickAction({ icon: Icon, label, desc, color, onClick }: {
  icon: typeof Battery; label: string; desc: string; color: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`glass-hover p-4 text-left bg-gradient-to-br ${color} group w-full`}
      aria-label={label}
    >
      <Icon className="w-5 h-5 text-white/60 mb-2 group-hover:text-white transition-colors" />
      <p className="text-sm font-semibold text-white mb-0.5">{label}</p>
      <p className="text-xs text-white/30">{desc}</p>
    </button>
  );
}

function ReadinessBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[11px] text-white/40 w-20">{label}</span>
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.3 }}
        />
      </div>
      <span className="text-[11px] text-white/30 w-8 text-right">{value}%</span>
    </div>
  );
}

function AlertRow({ name, label, status }: { name: string; label: string; status: "warning" | "critical" }) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.02]">
      <span className="text-sm text-white/60 truncate">{name}</span>
      <StatusBadge status={status} label={label} />
    </div>
  );
}

/**
 * ActivityHistoryPage — Timeline of user actions
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Clock, AlertTriangle, Package, Users, FileText,
  Database, Bot, Shield,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { EmptyState } from "@/components/common/EmptyState";
import { mockActivities } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { ActivityEntry } from "@/types";

const actionIcons: Record<string, React.ElementType> = {
  survival_plan_created: AlertTriangle,
  pack_created: Package,
  pack_downloaded: Package,
  contact_added: Users,
  contact_deleted: Users,
  document_added: FileText,
  document_updated: FileText,
  document_deleted: FileText,
  resource_updated: Database,
};

const actionColors: Record<string, string> = {
  survival_plan_created: "text-amber-warning bg-amber-warning/10",
  pack_created: "text-electric-purple bg-electric-purple/10",
  pack_downloaded: "text-neon-green bg-neon-green/10",
  contact_added: "text-neon-cyan bg-neon-cyan/10",
  contact_deleted: "text-red-critical bg-red-critical/10",
  document_added: "text-neon-cyan bg-neon-cyan/10",
  document_updated: "text-amber-warning bg-amber-warning/10",
  document_deleted: "text-red-critical bg-red-critical/10",
  resource_updated: "text-neon-green bg-neon-green/10",
};

export function ActivityHistoryPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityEntry[]>(mockActivities);

  useEffect(() => {
    if (user) {
      api.getActivityHistory(user.id).then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setActivities(data as ActivityEntry[]);
        }
      });
    }
  }, [user]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  if (activities.length === 0) {
    return (
      <PageWrapper>
        <PageHeader title="Activity History" subtitle="Your recent actions and events." icon={<Clock className="w-7 h-7" />} />
        <EmptyState title="No activity yet" message="Your actions will appear here as you use AEGIS." />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Activity History"
        subtitle="Your recent actions and events."
        icon={<Clock className="w-7 h-7" />}
      />

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px bg-white/5" />

        <div className="space-y-4">
          {activities.map((activity, i) => {
            const Icon = actionIcons[activity.action] || Shield;
            const colorClass = actionColors[activity.action] || "text-white/50 bg-white/10";

            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex gap-4 relative"
              >
                {/* Timeline dot */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Content */}
                <GlassCard className="flex-1 py-4">
                  <p className="text-sm text-white/80">{activity.description}</p>
                  <p className="text-xs text-white/30 mt-1">{formatTime(activity.created_at)}</p>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}

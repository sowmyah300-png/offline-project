/**
 * ResourceCenterPage — Current resource levels overview
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Battery, Wifi, Wallet, Car, Clock, Users, Database } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { mockResources } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { Resource } from "@/types";

const iconMap: Record<string, React.ElementType> = {
  Battery, Wifi, Wallet, Car, Clock, Users,
};

const cardAnim = (i: number) => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.08 } },
});

export function ResourceCenterPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>(mockResources);

  useEffect(() => {
    // Try loading from API, fall back to mock data
    if (user) {
      api.getResources(user.id).then((data: any) => {
        if (data) {
          // Map API response to Resource format
          setResources([
            { id: "battery", name: "Battery", icon: "Battery", value: `${data.battery}%`, status: data.battery > 50 ? "good" : data.battery > 20 ? "warning" : "critical", riskLevel: data.battery > 50 ? "Low" : data.battery > 20 ? "Moderate" : "High" },
            { id: "connectivity", name: "Connectivity", icon: "Wifi", value: data.connectivity, status: data.connectivity === "online" ? "good" : data.connectivity === "limited" ? "warning" : "critical", riskLevel: data.connectivity === "online" ? "Low" : "Moderate" },
            { id: "money", name: "Money", icon: "Wallet", value: `₹${data.money.toLocaleString()}`, status: data.money > 2000 ? "good" : data.money > 500 ? "warning" : "critical", riskLevel: data.money > 2000 ? "Low" : data.money > 500 ? "Moderate" : "High" },
            { id: "transport", name: "Transport", icon: "Car", value: data.transport, status: data.transport === "available" ? "good" : data.transport === "limited" ? "warning" : "critical", riskLevel: data.transport === "available" ? "Low" : "Moderate" },
            { id: "time", name: "Time", icon: "Clock", value: data.time_available, status: data.time_available === "flexible" ? "good" : "warning", riskLevel: "Low" },
            { id: "contacts", name: "Emergency Contacts", icon: "Users", value: "5 Active", status: "good", riskLevel: "Low" },
          ]);
        }
      });
    }
  }, [user]);

  return (
    <PageWrapper>
      <PageHeader
        title="Resource Center"
        subtitle="Monitor your available resources in real-time."
        icon={<Database className="w-7 h-7" />}
      />

      <motion.div
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {resources.map((resource, i) => {
          const Icon = iconMap[resource.icon] || Battery;
          return (
            <motion.div key={resource.id} variants={cardAnim(i)}>
              <GlassCard hover className="relative overflow-hidden">
                {/* Subtle gradient accent based on status */}
                <div
                  className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-10 ${
                    resource.status === "good" ? "bg-neon-green" :
                    resource.status === "warning" ? "bg-amber-warning" : "bg-red-critical"
                  }`}
                />

                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2.5 rounded-lg ${
                      resource.status === "good" ? "bg-neon-green/10 text-neon-green" :
                      resource.status === "warning" ? "bg-amber-warning/10 text-amber-warning" :
                      "bg-red-critical/10 text-red-critical"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <StatusBadge status={resource.status} />
                  </div>

                  <h3 className="text-sm text-white/50 mb-1">{resource.name}</h3>
                  <p className="text-2xl font-bold">{resource.value}</p>

                  <div className="mt-3 pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/30">Risk Level</span>
                      <span className={`text-xs font-medium ${
                        resource.riskLevel === "Low" ? "text-neon-green" :
                        resource.riskLevel === "Moderate" ? "text-amber-warning" : "text-red-critical"
                      }`}>
                        {resource.riskLevel}
                      </span>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>
    </PageWrapper>
  );
}

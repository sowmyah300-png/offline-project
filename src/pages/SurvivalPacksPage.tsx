/**
 * SurvivalPacksPage — Pre-built resource packs
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package, Plus, Plane, Home, Monitor, FileText,
  CheckCircle2, WifiOff, Clock, ChevronRight,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { NeonButton } from "@/components/common/NeonButton";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { mockPacks } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { SurvivalPack } from "@/types";

const packIcons: Record<string, React.ElementType> = {
  travel: Plane, home: Home, digital: Monitor, documents: FileText,
};

const cardAnim = (i: number) => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.1 } },
});

export function SurvivalPacksPage() {
  const { user } = useAuth();
  const [packs, setPacks] = useState<SurvivalPack[]>(mockPacks);
  const [showModal, setShowModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState<SurvivalPack | null>(null);
  const [newPack, setNewPack] = useState({ name: "", pack_type: "travel", items: "" });

  useEffect(() => {
    if (user) {
      api.getUserPacks(user.id).then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setPacks(data as SurvivalPack[]);
        }
      });
    }
  }, [user]);

  const handleCreatePack = async () => {
    if (!newPack.name.trim()) return;
    const items = newPack.items.split("\n").map((s) => s.trim()).filter(Boolean);

    if (user) {
      const result = await api.createPack({
        user_id: user.id,
        name: newPack.name,
        pack_type: newPack.pack_type,
        items,
        is_offline_available: false,
      });
      if (result) {
        setPacks((prev) => [...prev, result as SurvivalPack]);
      }
    }
    setShowModal(false);
    setNewPack({ name: "", pack_type: "travel", items: "" });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  return (
    <PageWrapper>
      <PageHeader
        title="Survival Packs"
        subtitle="Pre-built resource packs for different scenarios."
        icon={<Package className="w-7 h-7" />}
      />

      {/* Create button */}
      <div className="mb-6">
        <NeonButton onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Create Survival Pack
        </NeonButton>
      </div>

      {/* Pack detail view */}
      {selectedPack && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{selectedPack.name}</h2>
              <NeonButton variant="ghost" size="sm" onClick={() => setSelectedPack(null)}>
                Close
              </NeonButton>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedPack.items.map((item, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5">
                  <CheckCircle2 className="w-4 h-4 text-neon-green shrink-0" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Pack cards grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {packs.map((pack, i) => {
          const Icon = packIcons[pack.pack_type] || Package;
          return (
            <motion.div key={pack.id} variants={cardAnim(i)}>
              <GlassCard
                hover
                onClick={() => setSelectedPack(pack)}
                className="cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-electric-purple/10 text-electric-purple">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold">{pack.name}</h3>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-neon-cyan transition-colors" />
                    </div>
                    <p className="text-sm text-white/40 mb-3">
                      {pack.resource_count} resources
                    </p>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <div className="flex items-center gap-1 text-white/30">
                        <Clock className="w-3 h-3" />
                        Synced {formatDate(pack.last_synced)}
                      </div>
                      {pack.is_offline_available ? (
                        <StatusBadge status="good" label="Offline Ready" />
                      ) : (
                        <div className="flex items-center gap-1 text-white/30">
                          <WifiOff className="w-3 h-3" />
                          Online only
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Create Pack Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Survival Pack">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Pack Name</label>
            <input
              type="text"
              value={newPack.name}
              onChange={(e) => setNewPack((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Travel Pack"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Pack Type</label>
            <select
              value={newPack.pack_type}
              onChange={(e) => setNewPack((p) => ({ ...p, pack_type: e.target.value }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40"
            >
              <option value="travel">Travel</option>
              <option value="home">Home Emergency</option>
              <option value="digital">Digital Emergency</option>
              <option value="documents">Documents</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Items (one per line)</label>
            <textarea
              value={newPack.items}
              onChange={(e) => setNewPack((p) => ({ ...p, items: e.target.value }))}
              placeholder={"Passport copy\nEmergency cash\nPhone charger"}
              rows={5}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40 resize-none"
            />
          </div>
          <NeonButton fullWidth onClick={handleCreatePack}>
            <Plus className="w-4 h-4" /> Create Pack
          </NeonButton>
        </div>
      </Modal>
    </PageWrapper>
  );
}

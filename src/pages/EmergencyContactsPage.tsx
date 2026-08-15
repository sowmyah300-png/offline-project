/**
 * EmergencyContactsPage — Contact cards with actions
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users, Plus, Phone, MessageSquare, Edit, Trash2,
  Star, CheckCircle2, XCircle,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { NeonButton } from "@/components/common/NeonButton";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { mockContacts } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { EmergencyContact } from "@/types";

const cardAnim = (i: number) => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.08 } },
});

export function EmergencyContactsPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>(mockContacts);
  const [showModal, setShowModal] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "", relationship_type: "", phone: "", priority: 1,
  });

  useEffect(() => {
    if (user) {
      api.getContacts(user.id).then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setContacts(data as EmergencyContact[]);
        }
      });
    }
  }, [user]);

  const handleAddContact = async () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) return;
    if (user) {
      const result = await api.createContact({
        user_id: user.id,
        name: newContact.name,
        relationship_type: newContact.relationship_type || "other",
        phone: newContact.phone,
        priority: newContact.priority,
        is_available: true,
      });
      if (result) {
        setContacts((prev) => [...prev, result as EmergencyContact]);
      }
    }
    setShowModal(false);
    setNewContact({ name: "", relationship_type: "", phone: "", priority: 1 });
  };

  const handleDelete = async (contactId: number) => {
    await api.deleteContact(contactId);
    setContacts((prev) => prev.filter((c) => c.id !== contactId));
  };

  return (
    <PageWrapper>
      <PageHeader
        title="Emergency Contacts"
        subtitle="People you can reach in a crisis."
        icon={<Users className="w-7 h-7" />}
      />

      <div className="mb-6">
        <NeonButton onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Add Contact
        </NeonButton>
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {contacts.map((contact, i) => (
          <motion.div key={contact.id} variants={cardAnim(i)}>
            <GlassCard hover>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-purple to-magenta-pink flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold">{contact.name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{contact.name}</h3>
                      {contact.priority === 1 && (
                        <Star className="w-3.5 h-3.5 text-amber-warning fill-amber-warning" />
                      )}
                    </div>
                    <p className="text-xs text-white/40">{contact.relationship_type}</p>
                  </div>
                </div>
                {contact.is_available ? (
                  <CheckCircle2 className="w-4 h-4 text-neon-green shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-white/20 shrink-0" />
                )}
              </div>

              <p className="text-sm text-white/60 font-mono mb-1">{contact.phone}</p>
              <div className="flex items-center gap-2 mb-4">
                <StatusBadge status={contact.is_available ? "good" : "critical"} label={contact.is_available ? "Available" : "Unavailable"} />
                <span className="text-xs text-white/20">Priority {contact.priority}</span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-neon-green/10 text-neon-green text-xs font-medium hover:bg-neon-green/20 transition-colors">
                  <Phone className="w-3.5 h-3.5" /> Call
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-neon-cyan/10 text-neon-cyan text-xs font-medium hover:bg-neon-cyan/20 transition-colors">
                  <MessageSquare className="w-3.5 h-3.5" /> Message
                </button>
                <button
                  onClick={() => handleDelete(contact.id)}
                  className="px-3 py-2 rounded-lg bg-white/5 text-white/30 hover:text-red-critical hover:bg-red-critical/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>

      {/* Add Contact Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Emergency Contact">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Name</label>
            <input
              type="text"
              value={newContact.name}
              onChange={(e) => setNewContact((p) => ({ ...p, name: e.target.value }))}
              placeholder="Contact name"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Relationship</label>
            <input
              type="text"
              value={newContact.relationship_type}
              onChange={(e) => setNewContact((p) => ({ ...p, relationship_type: e.target.value }))}
              placeholder="e.g., Parent, Friend, Doctor"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={newContact.phone}
              onChange={(e) => setNewContact((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91-9876543210"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Priority (1 = highest)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={newContact.priority}
              onChange={(e) => setNewContact((p) => ({ ...p, priority: Number(e.target.value) }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <NeonButton fullWidth onClick={handleAddContact}>
            <Plus className="w-4 h-4" /> Add Contact
          </NeonButton>
        </div>
      </Modal>
    </PageWrapper>
  );
}

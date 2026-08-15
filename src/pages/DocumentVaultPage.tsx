/**
 * DocumentVaultPage — Secure document storage interface
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FileText, Plus, Shield, CreditCard, Plane, GraduationCap,
  Car, AlertTriangle, Lock, Trash2, Calendar, ScanLine, Loader2,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { NeonButton } from "@/components/common/NeonButton";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { mockDocuments } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/api/client";
import type { Document } from "@/types";

const categoryIcons: Record<string, React.ElementType> = {
  identity: Shield, insurance: CreditCard, travel: Plane,
  education: GraduationCap, vehicle: Car, emergency: AlertTriangle,
};

const categoryColors: Record<string, string> = {
  identity: "text-neon-cyan bg-neon-cyan/10",
  insurance: "text-electric-purple bg-electric-purple/10",
  travel: "text-magenta-pink bg-magenta-pink/10",
  education: "text-neon-green bg-neon-green/10",
  vehicle: "text-amber-warning bg-amber-warning/10",
  emergency: "text-red-critical bg-red-critical/10",
};

export function DocumentVaultPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [newDoc, setNewDoc] = useState({ name: "", category: "identity", expiry_date: "", status: "valid" });
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      api.getDocuments(user.id).then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setDocuments(data as Document[]);
        }
      });
    }
  }, [user]);

  const handleAddDocument = async () => {
    if (!newDoc.name.trim()) return;
    if (user) {
      const result = await api.createDocument({
        user_id: user.id,
        name: newDoc.name,
        category: newDoc.category,
        expiry_date: newDoc.expiry_date || null,
        status: newDoc.status,
      });
      if (result) {
        setDocuments((prev) => [...prev, result as Document]);
      }
    }
    setShowModal(false);
    setNewDoc({ name: "", category: "identity", expiry_date: "", status: "valid" });
  };

  const handleDelete = async (docId: number) => {
    await api.deleteDocument(docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const categories = ["all", "identity", "insurance", "travel", "education", "vehicle", "emergency"];
  const filtered = filter === "all" ? documents : documents.filter((d) => d.category === filter);

  /** Handle document image scan via Gemini Vision OCR */
  const handleScanDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanMessage(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1]; // Remove data:image/...;base64, prefix
        const result = await api.uploadDocumentOCR(base64);

        if (result && !result.error) {
          // Auto-fill the form with extracted data
          setNewDoc({
            name: result.name || file.name.replace(/\.[^/.]+$/, ""),
            category: mapDocTypeToCategory(result.document_type),
            expiry_date: result.expiry || "",
            status: result.expiry ? (new Date(result.expiry) > new Date() ? "valid" : "expired") : "valid",
          });
          setScanMessage(`Detected: ${result.document_type}. Review and save below.`);
          setShowModal(true);
        } else {
          setScanMessage(result?.error || "Could not scan document. Try a clearer photo.");
        }
        setIsScanning(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setScanMessage("Scan failed. Please add document details manually.");
      setIsScanning(false);
    }
    // Reset file input
    e.target.value = "";
  };

  /** Map OCR document type to our category system */
  const mapDocTypeToCategory = (docType: string): string => {
    const map: Record<string, string> = {
      passport: "travel", aadhaar: "identity", "pan card": "identity",
      "driving license": "vehicle", insurance: "insurance",
      certificate: "education", invoice: "identity",
    };
    return map[docType.toLowerCase()] || "identity";
  };

  const formatExpiry = (dateStr: string | null) => {
    if (!dateStr) return "No expiry";
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return "Expired";
    if (diff < 30) return `Expires in ${diff} days`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <PageWrapper>
      <PageHeader
        title="Document Vault"
        subtitle="Your essential documents, organized and accessible."
        icon={<Lock className="w-7 h-7" />}
      />

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <NeonButton onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Add Document
        </NeonButton>

        {/* Scan Document button */}
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleScanDocument}
            className="hidden"
          />
          <span className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm rounded-lg font-medium transition-all duration-300 bg-white/5 border border-white/20 text-white hover:bg-white/10 hover:border-neon-cyan/30">
            {isScanning ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Scanning...</>
            ) : (
              <><ScanLine className="w-4 h-4" /> Scan Document</>
            )}
          </span>
        </label>

        {/* Scan status message */}
        {scanMessage && (
          <span className="text-xs text-amber-400">{scanMessage}</span>
        )}

        {/* Privacy notice */}
        <span className="text-[10px] text-white/30 ml-auto hidden sm:block">
          Images are processed but never stored
        </span>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                filter === cat
                  ? "bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan"
                  : "bg-white/5 border border-white/10 text-white/40 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Document cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {filtered.map((doc, i) => {
          const Icon = categoryIcons[doc.category] || FileText;
          const colorClass = categoryColors[doc.category] || "text-white bg-white/10";

          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <GlassCard hover>
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2.5 rounded-lg ${colorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <StatusBadge status={doc.status} />
                </div>

                <h3 className="font-semibold mb-1">{doc.name}</h3>
                <p className="text-xs text-white/30 capitalize mb-2">{doc.category}</p>

                <div className="flex items-center gap-1 text-xs text-white/40 mb-4">
                  <Calendar className="w-3 h-3" />
                  {formatExpiry(doc.expiry_date)}
                </div>

                <button
                  onClick={() => handleDelete(doc.id)}
                  className="flex items-center gap-1.5 text-xs text-white/20 hover:text-red-critical transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Add Document Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Document">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Document Name</label>
            <input
              type="text"
              value={newDoc.name}
              onChange={(e) => setNewDoc((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Passport"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/20 focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Category</label>
            <select
              value={newDoc.category}
              onChange={(e) => setNewDoc((p) => ({ ...p, category: e.target.value }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40"
            >
              <option value="identity">Identity</option>
              <option value="insurance">Insurance</option>
              <option value="travel">Travel</option>
              <option value="education">Education</option>
              <option value="vehicle">Vehicle</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5">Expiry Date (optional)</label>
            <input
              type="date"
              value={newDoc.expiry_date}
              onChange={(e) => setNewDoc((p) => ({ ...p, expiry_date: e.target.value }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-cyan/40"
            />
          </div>
          <NeonButton fullWidth onClick={handleAddDocument}>
            <Plus className="w-4 h-4" /> Add Document
          </NeonButton>
        </div>
      </Modal>
    </PageWrapper>
  );
}

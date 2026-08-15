/**
 * types/index.ts — TypeScript Interfaces
 *
 * These define the "shape" of data throughout the app.
 * Using interfaces ensures type safety — TypeScript will warn you
 * if you try to use a property that doesn't exist.
 */

// ── User ──
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

// ── Auth ──
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ── Resources ──
export type ResourceStatus = "good" | "warning" | "critical";

export interface Resource {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  value: string;
  status: ResourceStatus;
  riskLevel: string;
}

export interface ResourceProfile {
  id: number;
  user_id: number;
  battery: number;
  connectivity: string;
  money: number;
  transport: string;
  time_available: string;
  updated_at: string;
}

// ── Survival ──
export type SituationType =
  | "lost"
  | "stranded"
  | "battery_critical"
  | "phone_low_battery"
  | "wallet_lost"
  | "vehicle_problem"
  | "lost_document"
  | "network_outage"
  | "power_outage"
  | "travel_problem"
  | "custom";

export interface SurvivalSituation {
  id: SituationType;
  label: string;
  icon: string;
  description: string;
  color: string;
}

export interface SurvivalFormData {
  situation: SituationType;
  battery: number;
  money: number;
  internet: boolean;
  transport: boolean;
  time_available: string;
  trusted_contact: boolean;
}

export interface SurvivalResult {
  id: number;
  user_id: number;
  situation: string;
  risk_level: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  risk_score: number;
  summary?: string;                          // Phase 3: human-readable analysis
  source?: "rules" | "ai" | "hybrid";        // Phase 3: what generated this
  do_now: string[];
  do_next: string[];
  avoid: string[];
  when_online: string[];
  preparation?: string[];                    // Phase 3: future prevention tips
  created_at: string;
}

// ── Emergency Contact ──
export interface EmergencyContact {
  id: number;
  user_id: number;
  name: string;
  relationship_type: string;
  phone: string;
  priority: number;
  is_available: boolean;
  created_at: string;
}

// ── Survival Pack ──
export interface SurvivalPack {
  id: number;
  user_id: number;
  name: string;
  pack_type: string;
  items: string[];
  resource_count: number;
  last_synced: string;
  is_offline_available: boolean;
  created_at: string;
}

// ── Document ──
export type DocumentStatus = "valid" | "expiring_soon" | "expired";

export interface Document {
  id: number;
  user_id: number;
  name: string;
  category: string;
  expiry_date: string | null;
  status: DocumentStatus;
  created_at: string;
  updated_at: string;
}

// ── Activity ──
export interface ActivityEntry {
  id: number;
  user_id: number;
  action: string;
  description: string;
  created_at: string;
}

// ── Chat / AI Copilot ──
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  source?: "ai" | "offline" | "hybrid";       // Phase 3: response origin
  actions?: string[];                         // Phase 3: actionable steps
  situation?: string;                         // Phase 3: classified situation
}

// ── Dashboard ──
export interface DashboardMetric {
  id: string;
  label: string;
  value: string;
  icon: string;
  status: ResourceStatus;
  description: string;
}

// ── Phase 3: AI Copilot Response ──
export interface CopilotResponse {
  response: string;
  source: "ai" | "offline" | "hybrid";
  situation?: string;
  actions: string[];
}

// ── Phase 3: AI Status ──
export interface AIStatus {
  ai_available: boolean;
  model: string;
  message: string;
}

// ── Phase 3: OCR Result ──
export interface OCRResult {
  document_type: string;
  name: string | null;
  date: string | null;
  expiry: string | null;
  organization: string | null;
  numbers: string[];
  source: string;
  error?: string;
}

// ── Phase 3: Knowledge Procedure ──
export interface KnowledgeProcedure {
  id: string;
  title: string;
  situation: string;
  steps: string[];
  warnings: string[];
  preparation: string[];
  emergency_contacts: string[];
  source_note: string;
}

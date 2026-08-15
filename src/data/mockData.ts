/**
 * mockData.ts — Centralized Mock Data
 *
 * All demo/placeholder data lives here.
 * Components import from this file instead of hardcoding fake data.
 * When the backend is connected, API calls replace this data.
 */

import type {
  Resource,
  SurvivalSituation,
  SurvivalResult,
  EmergencyContact,
  SurvivalPack,
  Document,
  ActivityEntry,
  ChatMessage,
  DashboardMetric,
} from "@/types";

// ── Dashboard Metrics ──
export const mockDashboardMetrics: DashboardMetric[] = [
  {
    id: "battery",
    label: "Battery Readiness",
    value: "72%",
    icon: "Battery",
    status: "good",
    description: "Phone charged and portable charger available",
  },
  {
    id: "connectivity",
    label: "Connectivity",
    value: "Online",
    icon: "Wifi",
    status: "good",
    description: "Connected to home Wi-Fi",
  },
  {
    id: "financial",
    label: "Financial Resources",
    value: "₹2,450",
    icon: "Wallet",
    status: "warning",
    description: "Cash and digital wallet balance",
  },
  {
    id: "documents",
    label: "Documents",
    value: "8/10",
    icon: "FileText",
    status: "good",
    description: "8 of 10 documents backed up offline",
  },
  {
    id: "contacts",
    label: "Emergency Contacts",
    value: "5 Active",
    icon: "Users",
    status: "good",
    description: "5 contacts with verified numbers",
  },
  {
    id: "travel",
    label: "Travel Readiness",
    value: "Ready",
    icon: "Compass",
    status: "good",
    description: "Travel pack synced and offline maps downloaded",
  },
];

// ── Resources ──
export const mockResources: Resource[] = [
  { id: "battery", name: "Battery", icon: "Battery", value: "72%", status: "good", riskLevel: "Low" },
  { id: "money", name: "Money", icon: "Wallet", value: "₹2,450", status: "warning", riskLevel: "Moderate" },
  { id: "transport", name: "Transport", icon: "Car", value: "Available", status: "good", riskLevel: "Low" },
  { id: "connectivity", name: "Connectivity", icon: "Wifi", value: "Online", status: "good", riskLevel: "Low" },
  { id: "time", name: "Time", icon: "Clock", value: "Flexible", status: "good", riskLevel: "Low" },
  { id: "contacts", name: "Emergency Contacts", icon: "Users", value: "5 Active", status: "good", riskLevel: "Low" },
];

// ── Survival Situations ──
export const mockSituations: SurvivalSituation[] = [
  { id: "lost", label: "Lost", icon: "MapPin", description: "You don't know where you are", color: "neon-cyan" },
  { id: "stranded", label: "Stranded", icon: "AlertTriangle", description: "No way to get home", color: "amber-warning" },
  { id: "battery_critical", label: "Phone Battery Critical", icon: "BatteryLow", description: "Phone about to die", color: "red-critical" },
  { id: "wallet_lost", label: "Wallet Lost", icon: "Wallet", description: "Lost wallet or money", color: "magenta-pink" },
  { id: "vehicle_problem", label: "Vehicle Problem", icon: "Car", description: "Vehicle broke down", color: "amber-warning" },
  { id: "lost_document", label: "Lost Document", icon: "FileX", description: "Lost an important document", color: "electric-purple" },
  { id: "network_outage", label: "Network Outage", icon: "WifiOff", description: "No internet or phone signal", color: "red-critical" },
  { id: "power_outage", label: "Power Outage", icon: "ZapOff", description: "No electricity", color: "amber-warning" },
  { id: "custom", label: "Custom Situation", icon: "PenTool", description: "Describe your own situation", color: "neon-cyan" },
];

// ── Mock Survival Result ──
export const mockSurvivalResult: SurvivalResult = {
  id: 1,
  user_id: 1,
  situation: "lost",
  risk_level: "HIGH",
  risk_score: 35,
  do_now: [
    "Stay calm and stop moving — assess your surroundings",
    "Enable battery saver mode",
    "Contact your trusted person and share your location",
    "Look for recognizable landmarks or street signs",
  ],
  do_next: [
    "If on foot, head toward the nearest main road or populated area",
    "Budget carefully for essential expenses only",
    "Find the nearest public transport or taxi stand",
  ],
  avoid: [
    "Avoid streaming video or playing games",
    "Do not wander into unfamiliar or isolated areas",
  ],
  when_online: [
    "Update your location with contacts",
    "Research local emergency services and helpline numbers",
    "Download offline maps for your area",
  ],
  created_at: new Date().toISOString(),
};

// ── Emergency Contacts ──
export const mockContacts: EmergencyContact[] = [
  { id: 1, user_id: 1, name: "Mom", relationship_type: "Parent", phone: "+91-9876543210", priority: 1, is_available: true, created_at: "2025-01-15T10:00:00Z" },
  { id: 2, user_id: 1, name: "Dad", relationship_type: "Parent", phone: "+91-9876543211", priority: 2, is_available: true, created_at: "2025-01-15T10:05:00Z" },
  { id: 3, user_id: 1, name: "Priya", relationship_type: "Friend", phone: "+91-9123456789", priority: 3, is_available: true, created_at: "2025-02-20T14:00:00Z" },
  { id: 4, user_id: 1, name: "Rahul", relationship_type: "Colleague", phone: "+91-9988776655", priority: 4, is_available: false, created_at: "2025-03-10T09:00:00Z" },
  { id: 5, user_id: 1, name: "Dr. Sharma", relationship_type: "Doctor", phone: "+91-9111222333", priority: 5, is_available: true, created_at: "2025-03-15T11:00:00Z" },
];

// ── Survival Packs ──
export const mockPacks: SurvivalPack[] = [
  {
    id: 1, user_id: 1, name: "Travel Pack", pack_type: "travel",
    items: ["Passport copy", "Travel insurance", "Emergency cash", "Offline maps", "Hotel booking", "Embassy contacts"],
    resource_count: 6, last_synced: "2025-08-10T08:00:00Z", is_offline_available: true, created_at: "2025-06-01T10:00:00Z",
  },
  {
    id: 2, user_id: 1, name: "Home Emergency Pack", pack_type: "home",
    items: ["First aid guide", "Emergency contacts list", "Insurance policy", "Power company number", "Water supplier contact"],
    resource_count: 5, last_synced: "2025-08-09T12:00:00Z", is_offline_available: true, created_at: "2025-05-15T10:00:00Z",
  },
  {
    id: 3, user_id: 1, name: "Digital Emergency Pack", pack_type: "digital",
    items: ["Password manager backup", "2FA recovery codes", "Bank helpline numbers", "Email recovery options"],
    resource_count: 4, last_synced: "2025-08-08T15:00:00Z", is_offline_available: false, created_at: "2025-07-01T10:00:00Z",
  },
  {
    id: 4, user_id: 1, name: "Documents Pack", pack_type: "documents",
    items: ["Aadhaar card copy", "PAN card copy", "Passport scan", "Driving license", "Insurance papers"],
    resource_count: 5, last_synced: "2025-08-07T09:00:00Z", is_offline_available: true, created_at: "2025-04-20T10:00:00Z",
  },
];

// ── Documents ──
export const mockDocuments: Document[] = [
  { id: 1, user_id: 1, name: "Passport", category: "identity", expiry_date: "2030-06-15T00:00:00Z", status: "valid", created_at: "2025-01-10T10:00:00Z", updated_at: "2025-01-10T10:00:00Z" },
  { id: 2, user_id: 1, name: "Aadhaar Card", category: "identity", expiry_date: null, status: "valid", created_at: "2025-01-10T10:05:00Z", updated_at: "2025-01-10T10:05:00Z" },
  { id: 3, user_id: 1, name: "Health Insurance", category: "insurance", expiry_date: "2025-09-14T00:00:00Z", status: "expiring_soon", created_at: "2025-02-01T10:00:00Z", updated_at: "2025-02-01T10:00:00Z" },
  { id: 4, user_id: 1, name: "Vehicle Insurance", category: "insurance", expiry_date: "2025-12-31T00:00:00Z", status: "valid", created_at: "2025-02-01T10:05:00Z", updated_at: "2025-02-01T10:05:00Z" },
  { id: 5, user_id: 1, name: "Driving License", category: "vehicle", expiry_date: "2028-03-20T00:00:00Z", status: "valid", created_at: "2025-03-01T10:00:00Z", updated_at: "2025-03-01T10:00:00Z" },
  { id: 6, user_id: 1, name: "Laptop Warranty", category: "emergency", expiry_date: "2025-01-01T00:00:00Z", status: "expired", created_at: "2025-01-15T10:00:00Z", updated_at: "2025-01-15T10:00:00Z" },
  { id: 7, user_id: 1, name: "PAN Card", category: "identity", expiry_date: null, status: "valid", created_at: "2025-01-10T10:10:00Z", updated_at: "2025-01-10T10:10:00Z" },
  { id: 8, user_id: 1, name: "Degree Certificate", category: "education", expiry_date: null, status: "valid", created_at: "2025-04-01T10:00:00Z", updated_at: "2025-04-01T10:00:00Z" },
];

// ── Activity History ──
export const mockActivities: ActivityEntry[] = [
  { id: 1, user_id: 1, action: "survival_plan_created", description: "Created survival plan for 'Lost' situation — Risk: HIGH", created_at: "2025-08-11T07:30:00Z" },
  { id: 2, user_id: 1, action: "pack_downloaded", description: "Downloaded Travel Pack for offline access", created_at: "2025-08-10T14:00:00Z" },
  { id: 3, user_id: 1, action: "contact_added", description: "Added emergency contact: Dr. Sharma (Doctor)", created_at: "2025-08-09T11:00:00Z" },
  { id: 4, user_id: 1, action: "document_updated", description: "Updated Health Insurance — status: expiring soon", created_at: "2025-08-08T16:00:00Z" },
  { id: 5, user_id: 1, action: "resource_updated", description: "Updated resources: battery→72%, money→₹2450", created_at: "2025-08-07T09:00:00Z" },
  { id: 6, user_id: 1, action: "pack_created", description: "Created survival pack: Digital Emergency Pack", created_at: "2025-07-01T10:00:00Z" },
  { id: 7, user_id: 1, action: "survival_plan_created", description: "Created survival plan for 'Network Outage' — Risk: MODERATE", created_at: "2025-06-28T18:00:00Z" },
  { id: 8, user_id: 1, action: "document_added", description: "Added document: Degree Certificate (education)", created_at: "2025-04-01T10:00:00Z" },
];

// ── AI Copilot Example Prompts ──
export const mockCopilotPrompts = [
  "I'm travelling tomorrow. What should I prepare?",
  "My phone is at 8%. What should I prioritize?",
  "Create an emergency checklist.",
  "What should I do if I lose my wallet?",
];

// ── AI Copilot Mock Responses ──
export const mockCopilotResponses: Record<string, string> = {
  default: `I'm AEGIS AI Copilot, your offline-first decision companion. I can help you prepare for emergencies, create checklists, and provide survival guidance.

**What I can help with:**
• Travel preparation and safety checklists
• Emergency response guidance
• Document backup recommendations
• Resource management tips

*Note: In Phase 2, I use pre-built responses. AI-powered responses will be available in a future update.*`,

  travel: `## 🧳 Travel Preparation Checklist

**Documents:**
✅ Passport / ID — check validity (6+ months)
✅ Travel insurance — verify coverage
✅ Hotel/transport booking confirmations
✅ Emergency embassy contact numbers

**Digital Preparation:**
✅ Download offline maps for your destination
✅ Save emergency contacts locally
✅ Backup important documents to phone
✅ Note down bank helpline numbers

**Physical Preparation:**
✅ Carry emergency cash (local currency)
✅ Portable phone charger (fully charged)
✅ First aid basics
✅ Written copy of important numbers

**AEGIS Recommendation:**
Create a **Travel Survival Pack** in AEGIS to have all this information available offline.`,

  battery: `## 🔋 Low Battery Priority Actions

**Immediately (under 8%):**
1. 📱 Turn on Airplane Mode
2. 🔅 Set brightness to minimum
3. 📍 Send your location to a trusted contact
4. 📝 Note down important numbers on paper

**If you can't charge soon:**
- Close ALL background apps
- Disable Bluetooth, Wi-Fi, GPS
- Only use phone for essential calls/SMS
- Turn off notifications

**Remember:**
A phone at 1% can still make an emergency call (112/100).

**AEGIS Tip:**
Set up your AEGIS Emergency Contacts so you can quickly share your location with one tap.`,

  wallet: `## 💰 Lost Wallet — Immediate Steps

**RIGHT NOW:**
1. 🏦 Call your bank(s) to block all cards
2. 📱 Block UPI/digital payment apps
3. 🚔 File a police complaint (online or nearest station)

**Within 1 hour:**
- Check recent locations — retrace your steps
- Ask nearby shops if anyone turned it in
- Check if your bank app shows unauthorized transactions

**Within 24 hours:**
- Apply for replacement cards
- Update your AEGIS financial resources status
- Set up temporary mobile payment methods

**Prevent next time:**
- Keep emergency cash separate from wallet
- Store card photos in AEGIS Document Vault
- Enable transaction alerts on all cards`,

  checklist: `## ✅ Emergency Preparedness Checklist

### 📱 Phone
- [ ] Emergency contacts saved and accessible offline
- [ ] Offline maps downloaded for home area
- [ ] Battery pack charged
- [ ] ICE (In Case of Emergency) contact set

### 💰 Financial
- [ ] Emergency cash at home (₹2,000-5,000)
- [ ] Bank helpline numbers saved offline
- [ ] UPI backup payment method configured

### 📄 Documents
- [ ] Aadhaar/PAN copies backed up digitally
- [ ] Insurance policies accessible offline
- [ ] Medical records/prescriptions saved
- [ ] Vehicle documents copied

### 👥 Contacts
- [ ] 3+ trusted contacts with verified numbers
- [ ] Nearest hospital number saved
- [ ] Local police station number saved

### 🏠 Home
- [ ] Flashlight/candles accessible
- [ ] Basic first aid kit
- [ ] Power company complaint number saved
- [ ] Water supplier contact saved`,
};

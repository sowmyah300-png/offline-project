/**
 * client.ts — API Client for FastAPI Backend
 *
 * This module provides functions to call the backend API.
 * Each function handles errors gracefully and returns null on failure,
 * so the UI can fall back to mock data when the backend is unavailable.
 *
 * HOW IT WORKS:
 * - In development, Vite proxies /api/* requests to localhost:8000
 * - If the backend is down, functions return null (not crash)
 * - Components check: if API data is null, use mock data instead
 */

const API_BASE = "/api";

/** Map HTTP status codes to user-friendly error messages */
function getErrorMessage(status: number, error: Record<string, unknown>): string {
  const detail = (error?.detail as string) || "";
  switch (status) {
    case 400: return detail || "Invalid request. Please check your input.";
    case 401: return "Please log in to continue.";
    case 403: return "You don't have permission for this action.";
    case 404: return "The requested item was not found.";
    case 422: return detail || "Invalid data. Please check your input.";
    case 429: return "Too many requests. Please wait a moment.";
    case 500: return "Server error. Please try again later.";
    case 503: return "Service temporarily unavailable.";
    default: return detail || `Request failed (${status}).`;
  }
}

/**
 * Generic fetch wrapper with error handling.
 * Returns the parsed JSON response, or null if the request fails.
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const message = getErrorMessage(response.status, error);
      console.error(`[AEGIS API] ${response.status}: ${message}`);

      // Handle rate limiting with retry hint
      if (response.status === 429) {
        console.warn("[AEGIS API] Rate limited. Slow down requests.");
      }

      return null;
    }

    // Handle 204 No Content (e.g., DELETE operations)
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (error) {
    // Network error (backend is down, no internet, etc.)
    console.warn(`API unavailable for ${endpoint}:`, error);
    return null;
  }
}

// ── User API ──

export async function signupUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  return request("/users/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function loginUser(data: { email: string; password: string }) {
  return request("/users/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getUser(userId: number) {
  return request(`/users/${userId}`);
}

// ── Survival API ──

export async function analyzeSurvival(data: {
  user_id: number;
  situation: string;
  battery: number;
  money: number;
  internet: boolean;
  transport: boolean;
  time_available: string;
  trusted_contact: boolean;
}) {
  return request("/survival/analyze", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getSurvivalHistory(userId: number) {
  return request(`/survival/history/${userId}`);
}

// ── Contacts API ──

export async function createContact(data: {
  user_id: number;
  name: string;
  relationship_type: string;
  phone: string;
  priority: number;
  is_available: boolean;
}) {
  return request("/contacts/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getContacts(userId: number) {
  return request(`/contacts/${userId}`);
}

export async function deleteContact(contactId: number) {
  return request(`/contacts/${contactId}`, { method: "DELETE" });
}

// ── Packs API ──

export async function createPack(data: {
  user_id: number;
  name: string;
  pack_type: string;
  items: string[];
  is_offline_available: boolean;
}) {
  return request("/packs/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getUserPacks(userId: number) {
  return request(`/packs/user/${userId}`);
}

export async function getPack(packId: number) {
  return request(`/packs/${packId}`);
}

// ── Documents API ──

export async function createDocument(data: {
  user_id: number;
  name: string;
  category: string;
  expiry_date?: string | null;
  status: string;
}) {
  return request("/documents/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getDocuments(userId: number) {
  return request(`/documents/${userId}`);
}

export async function deleteDocument(documentId: number) {
  return request(`/documents/${documentId}`, { method: "DELETE" });
}

// ── Resources API ──

export async function getResources(userId: number) {
  return request(`/resources/${userId}`);
}

export async function updateResources(
  userId: number,
  data: {
    battery?: number;
    connectivity?: string;
    money?: number;
    transport?: string;
    time_available?: string;
  }
) {
  return request(`/resources/${userId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ── Activity API ──

export async function getActivityHistory(userId: number) {
  return request(`/activity/${userId}`);
}

// ── Health Check ──

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

// ── Phase 3: AI Copilot API ──

import type { CopilotResponse, AIStatus, OCRResult } from "@/types";

/**
 * Send a message to the AI Copilot.
 * Returns AI-enhanced or offline response with actions.
 */
export async function sendCopilotMessage(
  message: string,
  userId?: number,
  resources?: Record<string, unknown>
): Promise<CopilotResponse | null> {
  return request<CopilotResponse>("/copilot/chat", {
    method: "POST",
    body: JSON.stringify({ message, user_id: userId, resources }),
  });
}

/**
 * Classify free-text into a situation category.
 */
export async function classifySituation(
  text: string
): Promise<{ situation: string; source: string } | null> {
  return request("/copilot/classify", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

/**
 * Check if AI service is available.
 */
export async function checkAiStatus(): Promise<AIStatus | null> {
  return request<AIStatus>("/copilot/status");
}

/**
 * Fetch the knowledge base for offline caching.
 */
export async function fetchKnowledge(): Promise<{
  procedures: unknown[];
  emergency_numbers: string[];
} | null> {
  return request("/copilot/knowledge");
}

/**
 * Upload a document image for OCR processing.
 * Image is processed but NOT stored on the server.
 */
export async function uploadDocumentOCR(
  imageBase64: string
): Promise<OCRResult | null> {
  return request<OCRResult>("/documents/ocr", {
    method: "POST",
    body: JSON.stringify({ image_base64: imageBase64 }),
  });
}

# AEGIS Offline Architecture

## Design Philosophy

AEGIS is designed to be **useful even with zero connectivity**. Every feature degrades gracefully:

| Feature | Online | Offline |
|---------|--------|---------|
| Dashboard | Real-time data from API | Cached data from localStorage |
| Survival Mode | AI-enhanced analysis | Rule engine analysis |
| AI Copilot | Gemini-powered chat | Cached procedures + local rules |
| Documents | Full CRUD via API | Read from cache |
| Contacts | Full CRUD via API | Read from cache |
| Packs | Full CRUD via API | Read from cache |

## Service Worker (`public/sw.js`)

### Caching Strategy

| Resource Type | Strategy | Rationale |
|--------------|----------|-----------|
| Static assets (JS, CSS) | **Cache-first** | Rarely change, fast loads |
| API responses | **Network-first** | Want fresh data, fallback to cached |
| HTML pages | **Network-first** | Get latest app version |

### Pre-cached Assets
On install, the service worker caches:
- `/` (app shell)
- `/index.html`

All other assets are cached on first access.

## localStorage Caching (`useOfflineData` hook)

### How It Works
1. Component calls `useOfflineData("contacts", fetchFn)`
2. Hook tries to fetch from API
3. If successful: updates localStorage cache + returns fresh data
4. If failed: returns cached data + sets `isUsingCachedData = true`

### Cache Keys
All cached data uses the prefix `aegis_cache_`:
- `aegis_cache_contacts` — Emergency contacts
- `aegis_cache_documents` — Document vault
- `aegis_cache_packs` — Survival packs
- `aegis_cache_knowledge_procedures` — Safety procedures
- `aegis_cache_emergency_numbers` — Emergency numbers

## Network Status Detection (`useNetworkStatus` hook)

### States

| State | Condition | UI Indicator |
|-------|-----------|-------------|
| **ONLINE** | `navigator.onLine` + backend health check passes | Hidden (clean) |
| **SYNCING** | Just reconnected, replaying queue | Amber bar |
| **OFFLINE** | `navigator.onLine = false` | Red pulse bar |
| **LOCAL_MODE** | Network exists but backend unreachable | Blue bar |

### Detection Method
1. Listen to `online`/`offline` browser events
2. Every 30 seconds: ping `/api/health`
3. Transition: OFFLINE → SYNCING (2s) → ONLINE

## PWA Support

### manifest.json
- App name: "AEGIS"
- Theme color: `#00f0ff` (neon cyan)
- Display: standalone (full-screen, no browser chrome)

### Installation
Users can install AEGIS as a native app on mobile and desktop via the browser's "Add to Home Screen" prompt.

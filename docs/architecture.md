# AEGIS Architecture

## System Overview

AEGIS is a full-stack web application built with a React frontend and FastAPI backend. The system is designed around one core principle: **everything must work offline**.

## Component Layers

### Frontend (React + TypeScript)

| Component | Purpose |
|-----------|---------|
| **Pages** | 13 page components (Dashboard, Survival, Copilot, etc.) |
| **Components** | Reusable UI: GlassCard, NeonButton, Toast, SkeletonLoader, etc. |
| **Hooks** | `useAuth`, `useOfflineData`, `useNetworkStatus`, `useToast` |
| **API Client** | Fetch wrapper with error classification and null-fallback |
| **Service Worker** | Cache-first for assets, network-first for API responses |

### Backend (FastAPI + SQLAlchemy)

| Component | Purpose |
|-----------|---------|
| **Routes** | REST API endpoints for all resources |
| **Services** | Business logic: survival engine, AI service, knowledge base |
| **Schemas** | Pydantic models for request/response validation |
| **Models** | SQLAlchemy ORM models for database |
| **Utils** | Password hashing, security utilities |

### AI Layer (Optional)

| Component | Purpose |
|-----------|---------|
| **ai_service.py** | Gemini API integration (classify, enhance, OCR) |
| **ai_safety.py** | Response validation, fake number detection |
| **knowledge_base.py** | 10 curated safety procedures |

## Data Flow

```
User Action → React Component → API Client → FastAPI Route
                                                    ↓
                                             Service Layer
                                          (Engine + AI + KB)
                                                    ↓
                                             SQLAlchemy ORM
                                                    ↓
                                              SQLite / PostgreSQL
```

When offline:
```
User Action → React Component → localStorage Cache → Local Fallback
```

## Design Decisions

1. **Null-return API pattern**: All API functions return `T | null`. Components always handle both cases.
2. **Layered AI**: The AI never makes decisions alone — rules engine always provides a baseline.
3. **No JWT (yet)**: Phase 2 uses localStorage auth for simplicity. JWT is a planned upgrade.
4. **SQLite default**: Zero-config database for development. PostgreSQL for production.

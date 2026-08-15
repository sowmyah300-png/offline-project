<div align="center">

# 🛡️ AEGIS

### Offline Life Survival Intelligence

**"When the world goes offline, you stay prepared."**

*A modern AI-powered survival intelligence platform that works even without internet.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)
![FastAPI](https://img.shields.io/badge/FastAPI-0.140-009688?style=for-the-badge&logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.14-3776AB?style=for-the-badge&logo=python)
![Gemini](https://img.shields.io/badge/Gemini_AI-integrated-8E75B2?style=for-the-badge&logo=google)
![PWA](https://img.shields.io/badge/PWA-Offline_First-5A0FC8?style=for-the-badge)

</div>

---

## 📌 The Problem

Every day, millions of people face situations where they lose access to basic resources — low battery, no internet, lost wallet, stranded in an unfamiliar area, cancelled transport. When you need help the most, your phone is dying and Google isn't loading.

**No app currently helps you make smart decisions when you're resource-constrained.**

## 💡 The Solution

**AEGIS** is an offline-first survival intelligence platform that:
- Analyzes your **exact situation and available resources**
- Generates **prioritized action plans** using a layered AI + rules engine
- Works **completely offline** using cached procedures and a local decision engine
- **Optionally enhances** responses with Google Gemini AI when available
- Stores your **emergency contacts, documents, and survival packs** locally

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Copilot** | Chat-based assistant powered by Gemini AI with offline fallback |
| 🚨 **Survival Mode** | 7-step situation analyzer with personalized risk scoring |
| 📊 **Command Center Dashboard** | Real-time resilience score, risk charts, document alerts |
| 📱 **Offline-First Architecture** | Service worker + localStorage caching for full offline support |
| 📄 **Document Vault** | Store and scan (OCR) important documents |
| 👥 **Emergency Contacts** | Quick-access contact management |
| 🎒 **Survival Packs** | Pre-built resource packs for common scenarios |
| 🔐 **Security Hardened** | bcrypt hashing, security headers, input validation |
| 🌐 **Network Status** | Real-time ONLINE/SYNCING/OFFLINE/LOCAL_MODE indicators |
| 🎨 **Futuristic UI** | Glassmorphism, neon accents, smooth animations |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                  FRONTEND (React)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Dashboard │  │ Survival │  │  AI Copilot   │  │
│  │ (Charts) │  │  Mode    │  │  (Chat UI)    │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       │              │               │          │
│  ┌────┴──────────────┴───────────────┴───────┐  │
│  │         API Client (fetch + cache)        │  │
│  │      useOfflineData / useNetworkStatus    │  │
│  └────┬──────────────────────────────────────┘  │
│       │   Service Worker (sw.js)                │
└───────┼─────────────────────────────────────────┘
        │  HTTP / REST
┌───────┼─────────────────────────────────────────┐
│       ▼           BACKEND (FastAPI)             │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  Routes  │→ │ Survival     │→ │ Knowledge │ │
│  │ (REST)   │  │ Engine       │  │ Base      │ │
│  └──────────┘  └──────┬───────┘  └───────────┘ │
│                       │                         │
│                ┌──────┴───────┐                  │
│                │  AI Service  │ (optional)       │
│                │  (Gemini)    │                  │
│                └──────┬───────┘                  │
│                       │                         │
│                ┌──────┴───────┐                  │
│                │ Safety Layer │                  │
│                │ (Validation) │                  │
│                └──────────────┘                  │
│                                                 │
│  ┌──────────────────────────────────────────┐   │
│  │         SQLite Database (SQLAlchemy)      │   │
│  │  Users │ Contacts │ Docs │ Packs │ Events│   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

---

## 🧠 AI Architecture

AEGIS uses a **layered intelligence pipeline** where AI is optional, not required:

```
User Input
    ↓
1. Situation Classifier (AI keyword fallback)
    ↓
2. Knowledge Base (10 curated safety procedures)
    ↓
3. Rule Engine (risk scoring + resource constraints)
    ↓
4. Resource Filters (remove impossible suggestions)
    ↓
5. AI Enhancement (Gemini — optional)
    ↓
6. Safety Validation (no fake numbers / dangerous advice)
    ↓
Final Response (with source: "ai" | "hybrid" | "offline")
```

> **Critical design principle:** The LLM is NEVER the sole source of safety-critical decisions.

---

## 📴 Offline Architecture

| Layer | Strategy |
|-------|----------|
| **Service Worker** | Cache-first for static assets, network-first for API |
| **localStorage** | Cached API responses via `useOfflineData` hook |
| **Knowledge Base** | 10 procedures + 25 emergency numbers cached locally |
| **Rule Engine** | Full survival analysis runs client-side when offline |
| **Network Status** | Real-time detection: ONLINE → SYNCING → OFFLINE → LOCAL_MODE |

---

## 🗄️ Database Structure

| Table | Fields |
|-------|--------|
| **Users** | id, name, email, hashed_password, created_at |
| **ResourceProfile** | user_id, battery, connectivity, money, transport, time |
| **SurvivalEvent** | user_id, situation, risk_level, risk_score, actions (JSON) |
| **EmergencyContact** | user_id, name, phone, relationship, is_primary |
| **Document** | user_id, name, category, status, expiry_date |
| **SurvivalPack** | user_id, name, items (JSON), is_offline_available |
| **ActivityLog** | user_id, action, description, created_at |

---

## 🛣️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/` | Create user (signup) |
| POST | `/api/users/login` | Login |
| GET | `/api/users/{id}` | Get user profile |
| POST | `/api/survival/analyze` | Run survival analysis |
| GET | `/api/survival/history/{id}` | Get survival history |
| POST | `/api/copilot/chat` | AI copilot conversation |
| POST | `/api/copilot/classify` | Classify situation from text |
| GET | `/api/copilot/status` | Check AI availability |
| GET | `/api/copilot/knowledge` | Get knowledge base |
| POST | `/api/documents/ocr` | Scan document (Gemini Vision) |
| CRUD | `/api/contacts/{id}` | Emergency contacts |
| CRUD | `/api/documents/{id}` | Document vault |
| CRUD | `/api/packs/{id}` | Survival packs |
| GET/PUT | `/api/resources/{id}` | Resource profile |
| GET | `/api/activity/{id}` | Activity history |
| GET | `/api/health` | Health check |

---

## 🖼️ Screenshots

> *Run the app locally to see the full UI. The interface features a dark futuristic theme with glassmorphism, neon accents, and animated charts.*

---

## 🚀 Installation

### Prerequisites
- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **pip** (Python package manager)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/aegis.git
cd aegis
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4. Configure Environment Variables
```bash
# Copy the example env file
cp backend/.env.example backend/.env

# Edit backend/.env and set your values:
# GEMINI_API_KEY=your-key-here  (optional — app works without it)
```

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | No | — | Google Gemini API key for AI features |
| `DATABASE_URL` | No | `sqlite:///./aegis.db` | Database connection string |
| `CORS_ORIGINS` | No | `http://localhost:5173` | Allowed frontend origins |
| `SECRET_KEY` | No | (generated) | JWT/session secret |

> **Get a free Gemini API key:** [aistudio.google.com](https://aistudio.google.com)

---

## 🏃 Running Locally

### Start Backend
```bash
cd backend
uvicorn app.main:app --reload
# API runs at http://127.0.0.1:8000
# Swagger docs at http://127.0.0.1:8000/docs
```

### Start Frontend (separate terminal)
```bash
npm run dev
# App runs at http://localhost:5173
```

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/ -v
```

### Frontend Type Check
```bash
npx tsc --noEmit
```

### Production Build
```bash
npm run build
```

---

## 🔒 Security

| Measure | Implementation |
|---------|----------------|
| **Password Hashing** | bcrypt via passlib |
| **Security Headers** | X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy |
| **CORS** | Configurable allowed origins (no wildcards in production) |
| **Input Validation** | Pydantic schemas on all endpoints |
| **Error Handling** | Global exception handler — never exposes stack traces |
| **API Keys** | Environment variables only — never in code or logs |
| **File Uploads** | Size + type validation for OCR |
| **AI Safety** | Response validation, fake number detection, dangerous content blocking |

---

## 🔮 Future Improvements

- [ ] JWT token-based authentication with refresh tokens
- [ ] Real-time WebSocket notifications
- [ ] GPS-based location-aware recommendations
- [ ] Multi-language support (Hindi, Tamil, etc.)
- [ ] Voice input for hands-free survival mode
- [ ] Community-sourced survival procedures
- [ ] Integration with government emergency APIs
- [ ] Export survival plans as PDF
- [ ] Dark/light theme toggle
- [ ] End-to-end encryption for document vault

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | FastAPI, SQLAlchemy 2.0, Pydantic, Python 3.14 |
| **Database** | SQLite (dev), PostgreSQL-ready (prod) |
| **AI** | Google Gemini (gemini-2.0-flash) |
| **Offline** | Service Worker, localStorage, Cache API |
| **Security** | bcrypt, CORS, security headers middleware |

---

## 📄 Documentation

Detailed documentation is available in the [`docs/`](docs/) folder:

| Document | Contents |
|----------|----------|
| [architecture.md](docs/architecture.md) | System overview, data flow, components |
| [api.md](docs/api.md) | All endpoints with examples |
| [database.md](docs/database.md) | Models and schema details |
| [ai.md](docs/ai.md) | AI pipeline, safety rules, fallback |
| [offline.md](docs/offline.md) | Service worker, caching, sync |
| [security.md](docs/security.md) | Auth, validation, headers |

---

## 🚢 Deployment

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy the `dist/` folder
```

### Backend (Railway / Render)
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Set `CORS_ORIGINS` to your production frontend URL.

---

<div align="center">

**Built with ❤️ for offline resilience**

*AEGIS — Because the best time to prepare was yesterday. The next best time is now.*

</div>

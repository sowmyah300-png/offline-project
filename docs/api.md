# AEGIS API Documentation

Base URL: `http://localhost:8000/api`

Swagger UI: `http://localhost:8000/docs`

## Authentication

### POST `/users/` — Create User (Signup)
```json
// Request
{ "name": "Alice", "email": "alice@example.com", "password": "SecurePass123" }

// Response 201
{ "id": 1, "name": "Alice", "email": "alice@example.com", "created_at": "..." }
```

### POST `/users/login` — Login
```json
// Request
{ "email": "alice@example.com", "password": "SecurePass123" }

// Response 200
{ "id": 1, "name": "Alice", "email": "alice@example.com", "created_at": "..." }

// Response 401
{ "detail": "Invalid email or password" }
```

## Survival

### POST `/survival/analyze` — Run Analysis
```json
// Request
{
  "user_id": 1, "situation": "lost",
  "battery": 20, "money": 0, "internet": false,
  "transport": false, "time_available": "1 hour", "trusted_contact": false
}

// Response 201
{
  "risk_level": "HIGH", "risk_score": 30,
  "do_now": ["Find a safe public location", ...],
  "do_next": [...], "avoid": [...], "when_online": [...],
  "summary": "Analysis for being lost...",
  "source": "rules",
  "preparation": ["Keep a physical map...", ...]
}
```

### GET `/survival/history/{user_id}` — Get History
Returns array of past survival analyses.

## AI Copilot

### POST `/copilot/chat` — Chat
```json
// Request
{ "message": "I lost my wallet", "user_id": 1 }

// Response 200
{
  "response": "Based on your message...",
  "source": "offline",
  "situation": "wallet_lost",
  "actions": ["Block bank cards", "File police report", ...]
}
```

### POST `/copilot/classify` — Classify Situation
```json
// Request
{ "text": "My phone is at 5%" }

// Response 200
{ "situation": "phone_low_battery", "source": "offline" }
```

### GET `/copilot/status` — AI Status
```json
// Response 200
{ "ai_available": false, "message": "AI service is offline. Using rule-based guidance." }
```

### GET `/copilot/knowledge` — Knowledge Base
Returns all cached procedures and emergency numbers.

### POST `/documents/ocr` — Scan Document
```json
// Request
{ "image_base64": "..." }

// Response 200
{ "document_type": "passport", "name": "...", "expiry": "2030-01-01", "source": "ai" }
```

## CRUD Resources

All CRUD endpoints follow the same pattern:

| Resource | Create | Read | Update | Delete |
|----------|--------|------|--------|--------|
| Contacts | POST `/contacts/` | GET `/contacts/{user_id}` | PUT `/contacts/{id}` | DELETE `/contacts/{id}` |
| Documents | POST `/documents/` | GET `/documents/{user_id}` | — | DELETE `/documents/{id}` |
| Packs | POST `/packs/` | GET `/packs/{user_id}` | PUT `/packs/{id}` | DELETE `/packs/{id}` |
| Resources | — | GET `/resources/{user_id}` | PUT `/resources/{user_id}` | — |
| Activity | — | GET `/activity/{user_id}` | — | — |

## Error Responses

All errors return a consistent JSON format:
```json
{ "detail": "Human-readable error message", "status": "error" }
```

| Code | Meaning |
|------|---------|
| 400 | Bad request / validation error |
| 401 | Authentication required |
| 404 | Resource not found |
| 422 | Invalid input data |
| 500 | Internal server error (details logged server-side only) |

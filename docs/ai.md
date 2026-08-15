# AEGIS AI Documentation

## Overview

AEGIS uses Google Gemini (`gemini-2.0-flash`) as an optional AI enhancement layer. The AI is **never** the sole decision-maker for safety-critical guidance.

## Pipeline

```
User Input
    |
    v
1. CLASSIFY ─────── AI (if available) or keyword matching
    |
    v
2. RETRIEVE ─────── Knowledge base lookup (10 curated procedures)
    |
    v
3. ANALYZE ──────── Rule engine (risk scoring + resource constraints)
    |
    v
4. FILTER ───────── Remove impossible suggestions (no money? no "take a cab")
    |
    v
5. ENHANCE ──────── AI generates personalized response (OPTIONAL)
    |
    v
6. VALIDATE ─────── Safety layer checks AI output
    |
    v
Final Response (source: "ai" | "hybrid" | "offline")
```

## AI Service (`ai_service.py`)

| Function | Purpose |
|----------|---------|
| `is_ai_available()` | Check if Gemini API key is configured |
| `classify_with_ai(text)` | Use AI to classify situation from free text |
| `enhance_with_ai(situation, analysis)` | Get AI-personalized recommendations |
| `copilot_chat(message, context)` | Full copilot conversation |
| `extract_document_info(base64)` | Gemini Vision OCR for documents |

## Safety Layer (`ai_safety.py`)

The safety layer validates all AI responses before returning them to users:

1. **Fake number detection** — Rejects fabricated emergency numbers
2. **Dangerous content blocking** — Blocks advice that could cause harm
3. **Response structure validation** — Ensures AI returns valid JSON
4. **Fallback to rules** — If AI response is invalid, uses rule engine output instead

## Knowledge Base (`knowledge_base.py`)

10 curated safety procedures covering:
- Lost in unfamiliar area
- Wallet/cards stolen
- Phone low battery
- No internet access
- Power outage
- Travel problems
- Medical emergency
- Natural disaster
- Stranded at night
- ID/documents lost

Each procedure includes:
- Step-by-step actions
- Warnings
- Preparation tips
- Relevant emergency numbers

## Emergency Numbers

25 curated numbers including:
- Police (100), Fire (101), Ambulance (102/108)
- Women helpline (181), Child helpline (1098)
- Disaster management (1078), Mental health (NIMHANS)
- Unified emergency (112)

## Offline Behavior

When `GEMINI_API_KEY` is not set:
- AI functions return `None`
- The pipeline skips step 5 (AI enhance)
- All responses use `source: "offline"`
- Knowledge base and rule engine provide full functionality

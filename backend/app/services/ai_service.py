"""
ai_service.py — Gemini AI Integration Service

This is the optional AI layer of AEGIS.

ARCHITECTURE:
    User Input
        -> classify_situation() [AI or keyword fallback]
        -> knowledge_base.search_knowledge() [RAG retrieval]
        -> survival_engine.analyze_survival() [rule-based analysis]
        -> enhance_with_ai() [optional AI personalization]
        -> ai_safety.validate_ai_response() [safety check]
        -> Final Response

KEY PRINCIPLE: The app works WITHOUT AI. AI only enhances.
If the API key is missing or the API fails, everything still works.

SETUP:
    Set GEMINI_API_KEY in your .env file.
    Get a free key at: https://aistudio.google.com
"""

import os
import json
import traceback
from typing import Optional

from app.services.ai_safety import get_safety_system_prompt, validate_ai_response


# ── Gemini Client (lazy-loaded) ──

_client = None
_model_name = "gemini-2.0-flash"


def _get_client():
    """
    Lazy-load the Gemini client.
    Returns None if the API key is not set.
    """
    global _client
    if _client is not None:
        return _client

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None

    try:
        from google import genai
        _client = genai.Client(api_key=api_key)
        return _client
    except Exception as e:
        print(f"[AEGIS] Warning: Could not initialize Gemini client: {e}")
        return None


def is_ai_available() -> bool:
    """Check if the AI service is configured and reachable."""
    return _get_client() is not None


def classify_situation_ai(free_text: str) -> Optional[str]:
    """
    Use AI to classify free-text input into a situation category.
    Returns None if AI is unavailable (caller should use keyword fallback).
    """
    client = _get_client()
    if not client:
        return None

    prompt = f"""Classify this user message into exactly ONE of these categories:
- lost
- stranded
- phone_low_battery
- wallet_lost
- vehicle_problem
- lost_document
- network_outage
- power_outage
- travel_problem
- custom

User message: "{free_text}"

Respond with ONLY the category name, nothing else."""

    try:
        response = client.models.generate_content(
            model=_model_name,
            contents=prompt,
        )
        category = response.text.strip().lower().replace('"', '').replace("'", "")

        valid = {
            "lost", "stranded", "phone_low_battery", "wallet_lost",
            "vehicle_problem", "lost_document", "network_outage",
            "power_outage", "travel_problem", "custom",
        }
        if category in valid:
            return category
        return None
    except Exception as e:
        print(f"[AEGIS] AI classification failed: {e}")
        return None


def enhance_recommendations(
    situation: str,
    resources: dict,
    base_recommendations: dict,
    knowledge_context: Optional[dict] = None,
) -> Optional[dict]:
    """
    Ask AI to enhance the rule-based recommendations with personalization.

    Args:
        situation: The classified situation type
        resources: Resource constraints dict from survival_engine
        base_recommendations: The rule-based output (do_now, do_next, etc.)
        knowledge_context: Relevant knowledge base entry (RAG context)

    Returns:
        Enhanced recommendations dict, or None if AI fails.
    """
    client = _get_client()
    if not client:
        return None

    # Build the context prompt
    resource_summary = ""
    for key, val in resources.items():
        if isinstance(val, dict):
            resource_summary += f"- {key}: {val.get('note', 'unknown')}\n"

    knowledge_text = ""
    if knowledge_context:
        knowledge_text = f"""
Relevant safety procedure from AEGIS knowledge base:
Title: {knowledge_context.get('title', '')}
Steps: {json.dumps(knowledge_context.get('steps', []))}
Warnings: {json.dumps(knowledge_context.get('warnings', []))}
"""

    prompt = f"""{get_safety_system_prompt()}

The user is in this situation: {situation}

Their available resources:
{resource_summary}

AEGIS rule-based engine has already generated these recommendations:
DO NOW: {json.dumps(base_recommendations.get('do_now', []))}
DO NEXT: {json.dumps(base_recommendations.get('do_next', []))}
AVOID: {json.dumps(base_recommendations.get('avoid', []))}
WHEN ONLINE: {json.dumps(base_recommendations.get('when_online', []))}
{knowledge_text}

Your task: Enhance and personalize these recommendations based on the user's specific resource constraints. Keep the structure but make them more specific and actionable.

IMPORTANT: Only suggest actions that are possible given their resources. If they have no internet, don't suggest using apps.

Respond ONLY in this JSON format:
{{
  "summary": "Brief 1-2 sentence personalized summary",
  "risk_level": "{base_recommendations.get('risk_level', 'MODERATE')}",
  "risk_score": {base_recommendations.get('risk_score', 50)},
  "do_now": ["step 1", "step 2", ...],
  "do_next": ["step 1", "step 2", ...],
  "avoid": ["item 1", "item 2", ...],
  "when_online": ["item 1", "item 2", ...],
  "preparation": ["tip 1", "tip 2", ...]
}}"""

    try:
        response = client.models.generate_content(
            model=_model_name,
            contents=prompt,
        )
        text = response.text.strip()

        # Extract JSON from response (handle markdown code blocks)
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()

        result = json.loads(text)

        # Validate through safety layer
        result = validate_ai_response(result)
        result["source"] = "ai"

        return result

    except json.JSONDecodeError:
        print("[AEGIS] AI returned invalid JSON, falling back to rules")
        return None
    except Exception as e:
        print(f"[AEGIS] AI enhancement failed: {e}")
        return None


def process_copilot_message(
    message: str,
    user_context: Optional[dict] = None,
) -> dict:
    """
    Process a copilot chat message.

    This is the main entry point for the AI Copilot feature.

    Pipeline:
    1. Classify the situation (AI or keyword fallback)
    2. Search knowledge base for relevant procedures
    3. If AI available: get personalized response
    4. If AI unavailable: return knowledge base + rule-based response
    5. Run safety validation

    Returns a dict with:
    - response: text response for the chat
    - source: "ai" | "offline" | "hybrid"
    - situation: classified situation type (if applicable)
    - actions: list of actionable steps (if applicable)
    """
    from app.services.knowledge_base import search_knowledge, get_procedure
    from app.services.survival_engine import classify_situation

    # Step 1: Classify the situation
    situation = classify_situation_ai(message)
    classification_source = "ai"

    if situation is None:
        situation = classify_situation(message)
        classification_source = "offline"

    # Step 2: Get knowledge — prioritize the classified situation over text search
    primary_knowledge = get_procedure(situation)
    if not primary_knowledge:
        knowledge_results = search_knowledge(message)
        primary_knowledge = knowledge_results[0] if knowledge_results else get_procedure("custom")

    # Step 3: Try AI-powered response
    client = _get_client()
    if client:
        try:
            context_text = ""
            if user_context:
                context_text = f"""
User's current resources:
- Battery: {user_context.get('battery', 'unknown')}%
- Money: Rs.{user_context.get('money', 'unknown')}
- Internet: {'Yes' if user_context.get('internet', True) else 'No'}
- Transport: {'Yes' if user_context.get('transport', True) else 'No'}
"""

            knowledge_text = ""
            if primary_knowledge:
                knowledge_text = f"""
Relevant AEGIS knowledge:
Title: {primary_knowledge.get('title', '')}
Steps: {json.dumps(primary_knowledge.get('steps', [])[:5])}
Warnings: {json.dumps(primary_knowledge.get('warnings', [])[:3])}
Emergency contacts: {json.dumps(primary_knowledge.get('emergency_contacts', []))}
"""

            prompt = f"""{get_safety_system_prompt()}

User message: "{message}"
Classified situation: {situation}
{context_text}
{knowledge_text}

Respond naturally and helpfully. Include:
1. A direct answer to their question
2. 3-5 specific, actionable steps they can take
3. Any relevant warnings
4. Emergency contacts if the situation is serious

Keep your response concise (under 300 words). Be warm but professional.
Do NOT use markdown headers. Use plain text with numbered lists.
Remember: you are AEGIS, an offline survival assistant."""

            response = client.models.generate_content(
                model=_model_name,
                contents=prompt,
            )
            ai_text = response.text.strip()

            # Build action items from knowledge base
            actions = primary_knowledge.get("steps", [])[:5] if primary_knowledge else []

            return {
                "response": ai_text,
                "source": "ai",
                "situation": situation,
                "actions": actions,
            }

        except Exception as e:
            print(f"[AEGIS] Copilot AI failed, using offline: {e}")

    # Step 4: Offline fallback response
    if primary_knowledge:
        steps_text = "\n".join(f"{i+1}. {step}" for i, step in enumerate(primary_knowledge["steps"][:5]))
        warnings_text = "\n".join(f"- {w}" for w in primary_knowledge.get("warnings", [])[:3])

        offline_response = (
            f"Based on your message, this seems related to: {primary_knowledge['title']}\n\n"
            f"Here are the recommended steps:\n{steps_text}\n\n"
        )
        if warnings_text:
            offline_response += f"Important warnings:\n{warnings_text}\n\n"

        contacts = primary_knowledge.get("emergency_contacts", [])
        if contacts:
            offline_response += "Emergency contacts:\n" + "\n".join(f"- {c}" for c in contacts) + "\n\n"

        offline_response += (
            "Note: AI personalization is currently unavailable. "
            "AEGIS is using offline survival guidance."
        )

        return {
            "response": offline_response,
            "source": "offline",
            "situation": situation,
            "actions": primary_knowledge.get("steps", [])[:5],
        }

    # Ultimate fallback
    return {
        "response": (
            "I understand you need help. Here's what I recommend:\n\n"
            "1. Stay calm and assess your immediate safety\n"
            "2. Contact a trusted person if possible\n"
            "3. If in danger, call 112 (unified emergency)\n"
            "4. Conserve your phone battery\n"
            "5. Head to the nearest safe public location\n\n"
            "AI personalization is currently unavailable. "
            "AEGIS is using basic offline guidance."
        ),
        "source": "offline",
        "situation": "custom",
        "actions": [
            "Assess immediate safety",
            "Contact a trusted person",
            "Call 112 if in danger",
            "Conserve battery",
            "Find a safe location",
        ],
    }


def extract_document_info(image_base64: str) -> Optional[dict]:
    """
    Extract metadata from a document image using Gemini Vision.

    The image is processed but NOT stored.

    Returns:
        dict with document_type, name, date, expiry, organization, numbers
        or None if AI is unavailable
    """
    client = _get_client()
    if not client:
        return None

    try:
        import base64

        prompt = """Analyze this document image and extract the following information.
Return ONLY a JSON object with these fields:
{
  "document_type": "e.g., passport, aadhaar, PAN card, driving license, insurance, certificate, invoice, unknown",
  "name": "person's name if visible, or null",
  "date": "issue date if visible (YYYY-MM-DD format), or null",
  "expiry": "expiry date if visible (YYYY-MM-DD format), or null",
  "organization": "issuing organization if visible, or null",
  "numbers": ["list of important numbers like document number, policy number, etc."]
}

If you can't read a field, set it to null. Do NOT fabricate information."""

        # Build the content with image
        contents = [
            {
                "role": "user",
                "parts": [
                    {"text": prompt},
                    {
                        "inline_data": {
                            "mime_type": "image/jpeg",
                            "data": image_base64,
                        }
                    },
                ],
            }
        ]

        response = client.models.generate_content(
            model=_model_name,
            contents=contents,
        )
        text = response.text.strip()

        # Extract JSON
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()

        result = json.loads(text)

        # Ensure required fields exist
        result.setdefault("document_type", "unknown")
        result.setdefault("name", None)
        result.setdefault("date", None)
        result.setdefault("expiry", None)
        result.setdefault("organization", None)
        result.setdefault("numbers", [])

        return result

    except Exception as e:
        print(f"[AEGIS] Document OCR failed: {e}")
        traceback.print_exc()
        return None

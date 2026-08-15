"""
ai_safety.py — AI Safety Guardrails

Validates and sanitizes AI responses to prevent:
- Fake emergency numbers
- Dangerous instructions
- Overconfident medical/legal advice
- Fabricated official information

This module is the last gate before AI output reaches the user.
"""

import re


# System prompt that constrains the AI's behavior
SAFETY_SYSTEM_PROMPT = """You are AEGIS, an Offline Life Survival Intelligence assistant.

RULES YOU MUST FOLLOW:
1. NEVER invent or fabricate emergency phone numbers. Only use verified numbers.
2. NEVER give specific medical advice (e.g., dosage, diagnosis). Say "consult a doctor."
3. NEVER give specific legal advice. Say "consult a lawyer" or "file a police report."
4. NEVER claim to be an official emergency service.
5. NEVER provide instructions that could cause physical harm.
6. NEVER fabricate official government procedures — say "check the official portal."
7. Always recommend calling 112 (India unified emergency) for life-threatening situations.
8. Be honest about uncertainty — say "I'm not sure" rather than guessing.
9. Keep recommendations practical and actionable given the user's available resources.
10. Respond in structured JSON format when asked.

You help people make safer decisions when they have limited connectivity, battery, money, or time.
You are NOT a replacement for emergency services, medical professionals, or legal advisors.

DISCLAIMER: Your guidance is general and informational. For emergencies, always call 112."""


def get_safety_system_prompt() -> str:
    """Return the safety system prompt for AI context."""
    return SAFETY_SYSTEM_PROMPT


# Known real Indian emergency numbers (used to validate AI output)
REAL_EMERGENCY_NUMBERS = {
    "112", "100", "101", "102", "108", "181", "1098",
    "1800-258-1800", "1947", "139", "155260", "14461",
}


def validate_ai_response(response: dict) -> dict:
    """
    Validate an AI response for safety violations.

    Checks:
    1. Required fields exist
    2. Risk level is valid
    3. Risk score is in range
    4. No fake phone numbers
    5. No dangerous keywords

    Returns the response with a 'safety_validated' flag added.
    """
    errors = []

    # Check required fields
    required = ["risk_level", "do_now", "do_next", "avoid", "when_online"]
    for field in required:
        if field not in response:
            errors.append(f"Missing required field: {field}")

    # Validate risk level
    valid_levels = {"CRITICAL", "HIGH", "MODERATE", "LOW"}
    if response.get("risk_level") and response["risk_level"] not in valid_levels:
        response["risk_level"] = "MODERATE"  # Default to safe value
        errors.append("Invalid risk_level corrected to MODERATE")

    # Validate risk score
    score = response.get("risk_score", 50)
    if not isinstance(score, (int, float)) or score < 0 or score > 100:
        response["risk_score"] = 50
        errors.append("Invalid risk_score corrected to 50")

    # Sanitize all text fields
    for key in ["do_now", "do_next", "avoid", "when_online", "preparation"]:
        if key in response and isinstance(response[key], list):
            response[key] = sanitize_recommendations(response[key])

    if response.get("summary"):
        response["summary"] = sanitize_text(response["summary"])

    response["safety_validated"] = len(errors) == 0
    if errors:
        response["safety_notes"] = errors

    return response


def sanitize_recommendations(items: list[str]) -> list[str]:
    """Remove or flag recommendations that could be dangerous."""
    sanitized = []
    for item in items:
        cleaned = sanitize_text(item)
        if cleaned:  # Skip items that were entirely removed
            sanitized.append(cleaned)
    return sanitized


def sanitize_text(text: str) -> str:
    """
    Clean a single text string for safety.
    - Removes fabricated phone numbers (numbers that look like phone numbers but aren't real)
    - Flags dangerous instruction patterns
    """
    # Find phone-number-like patterns
    phone_patterns = re.findall(r'\b\d{3,4}[-\s]?\d{3,4}[-\s]?\d{3,4}\b', text)
    for number in phone_patterns:
        clean_num = re.sub(r'[-\s]', '', number)
        # If it looks like a phone number but isn't in our known list, flag it
        if clean_num not in REAL_EMERGENCY_NUMBERS and len(clean_num) >= 7:
            text = text.replace(number, "[number removed for safety]")

    # Check for dangerous instruction patterns
    dangerous_patterns = [
        r"take\s+\d+\s*(mg|pill|tablet|dose)",  # Medical dosage
        r"inject\s+",  # Injection instructions
        r"mix\s+.*chemical",  # Chemical mixing
    ]
    for pattern in dangerous_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            return "[Recommendation removed: contains potentially dangerous instructions. Consult a professional.]"

    return text

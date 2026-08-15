"""
copilot.py — AI Copilot API Routes

Handles the AI copilot chat, situation classification, and AI status.

The copilot uses a layered pipeline:
1. Classify the situation (AI or keyword fallback)
2. Search the knowledge base for relevant procedures
3. Run rule-based analysis
4. Enhance with AI (if available)
5. Safety-validate the response
6. Return to frontend
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import ActivityLog
from app.schemas.copilot import (
    CopilotRequest, CopilotResponse,
    ClassifyRequest, ClassifyResponse,
    AIStatusResponse,
)
from app.services.ai_service import (
    process_copilot_message,
    classify_situation_ai,
    is_ai_available,
)
from app.services.survival_engine import classify_situation
from app.services.knowledge_base import get_all_procedures, get_emergency_numbers

router = APIRouter(prefix="/api/copilot", tags=["AI Copilot"])


@router.post("/chat", response_model=CopilotResponse)
def copilot_chat(request: CopilotRequest, db: Session = Depends(get_db)):
    """
    Main copilot chat endpoint.

    Accepts a user message and returns an AI-enhanced or offline response
    with classified situation and actionable steps.
    """
    result = process_copilot_message(
        message=request.message,
        user_context=request.resources,
    )

    # Log the activity if user_id is provided
    if request.user_id:
        activity = ActivityLog(
            user_id=request.user_id,
            action="copilot_chat",
            description=f"Copilot query ({result.get('source', 'unknown')}): {request.message[:100]}",
        )
        db.add(activity)
        db.commit()

    return CopilotResponse(
        response=result["response"],
        source=result["source"],
        situation=result.get("situation"),
        actions=result.get("actions", []),
    )


@router.post("/classify", response_model=ClassifyResponse)
def classify_text(request: ClassifyRequest):
    """
    Classify free-text input into a situation category.
    Uses AI if available, falls back to keyword matching.
    """
    # Try AI first
    situation = classify_situation_ai(request.text)
    source = "ai"

    # Fallback to keyword matching
    if situation is None:
        situation = classify_situation(request.text)
        source = "offline"

    return ClassifyResponse(situation=situation, source=source)


@router.get("/status", response_model=AIStatusResponse)
def ai_status():
    """Check if the AI service is configured and available."""
    available = is_ai_available()
    return AIStatusResponse(
        ai_available=available,
        message="AI service is online and ready" if available else "AI service is offline. Using rule-based guidance.",
    )


@router.get("/knowledge")
def get_knowledge():
    """
    Return the full knowledge base for frontend caching.
    This allows the frontend to work fully offline.
    """
    return {
        "procedures": get_all_procedures(),
        "emergency_numbers": get_emergency_numbers(),
    }

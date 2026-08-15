"""
survival.py — Survival Analysis API Routes

Handles running survival analyses and retrieving history.
"""

import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import SurvivalEvent, User, ActivityLog
from app.schemas.survival import SurvivalRequest, SurvivalResponse, VALID_SITUATIONS
from app.services.survival_engine import analyze_survival, generate_resource_constraints
from app.services.knowledge_base import get_procedure
from app.services.ai_service import enhance_recommendations, is_ai_available

router = APIRouter(prefix="/api/survival", tags=["Survival Analysis"])


@router.post("/analyze", response_model=SurvivalResponse, status_code=status.HTTP_201_CREATED)
def run_survival_analysis(request: SurvivalRequest, db: Session = Depends(get_db)):
    """
    Run a survival analysis.
    
    Steps:
    1. Validate the user exists
    2. Validate the situation type
    3. Run the survival engine
    4. Save the result to the database
    5. Log the activity
    6. Return the analysis
    """
    # Check user exists
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Validate situation
    if request.situation not in VALID_SITUATIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid situation. Must be one of: {', '.join(VALID_SITUATIONS)}"
        )

    # Run the survival engine (rule-based)
    result = analyze_survival(
        situation=request.situation,
        battery=request.battery,
        money=request.money,
        internet=request.internet,
        transport=request.transport,
        time_available=request.time_available,
        trusted_contact=request.trusted_contact,
    )

    # Try AI enhancement (optional — falls back gracefully)
    if is_ai_available():
        try:
            resources = generate_resource_constraints(
                request.battery, request.money, request.internet,
                request.transport, request.time_available, request.trusted_contact,
            )
            knowledge = get_procedure(request.situation)
            ai_result = enhance_recommendations(
                situation=request.situation,
                resources=resources,
                base_recommendations=result,
                knowledge_context=knowledge,
            )
            if ai_result:
                # Merge AI enhancements with rule-based results
                result["summary"] = ai_result.get("summary", result.get("summary"))
                result["do_now"] = ai_result.get("do_now", result["do_now"])
                result["do_next"] = ai_result.get("do_next", result["do_next"])
                result["avoid"] = ai_result.get("avoid", result["avoid"])
                result["when_online"] = ai_result.get("when_online", result["when_online"])
                result["preparation"] = ai_result.get("preparation", result.get("preparation", []))
                result["source"] = "hybrid"  # Rules + AI
        except Exception:
            pass  # Keep rule-based result on any AI failure

    # Save to database
    event = SurvivalEvent(
        user_id=request.user_id,
        situation=request.situation,
        battery=request.battery,
        money=request.money,
        internet=request.internet,
        transport=request.transport,
        time_available=request.time_available,
        trusted_contact=request.trusted_contact,
        risk_level=result["risk_level"],
        risk_score=result["risk_score"],
        recommendations=json.dumps({
            "do_now": result["do_now"],
            "do_next": result["do_next"],
            "avoid": result["avoid"],
            "when_online": result["when_online"],
            "preparation": result.get("preparation", []),
            "summary": result.get("summary", ""),
            "source": result.get("source", "rules"),
        }),
    )
    db.add(event)

    # Log the activity
    source_label = result.get('source', 'rules')
    activity = ActivityLog(
        user_id=request.user_id,
        action="survival_plan_created",
        description=f"Created {source_label} survival plan for '{request.situation}' — Risk: {result['risk_level']}"
    )
    db.add(activity)

    db.commit()
    db.refresh(event)

    # Build response (parse JSON recommendations back into lists)
    return _event_to_response(event)


@router.get("/history/{user_id}", response_model=list[SurvivalResponse])
def get_survival_history(user_id: int, db: Session = Depends(get_db)):
    """Get all past survival analyses for a user, newest first."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    events = (
        db.query(SurvivalEvent)
        .filter(SurvivalEvent.user_id == user_id)
        .order_by(SurvivalEvent.created_at.desc())
        .all()
    )

    return [_event_to_response(e) for e in events]


def _event_to_response(event: SurvivalEvent) -> dict:
    """
    Helper to convert a database event into the API response format.
    Parses the JSON recommendations string back into Python lists.
    """
    recs = json.loads(event.recommendations)
    return {
        "id": event.id,
        "user_id": event.user_id,
        "situation": event.situation,
        "risk_level": event.risk_level,
        "risk_score": event.risk_score,
        "summary": recs.get("summary", None),
        "source": recs.get("source", "rules"),
        "do_now": recs.get("do_now", []),
        "do_next": recs.get("do_next", []),
        "avoid": recs.get("avoid", []),
        "when_online": recs.get("when_online", []),
        "preparation": recs.get("preparation", []),
        "created_at": event.created_at,
    }

"""
activity.py — Activity History API Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import ActivityLog, User
from app.schemas.activity import ActivityResponse

router = APIRouter(prefix="/api/activity", tags=["Activity History"])


@router.get("/{user_id}", response_model=list[ActivityResponse])
def get_activity_history(user_id: int, db: Session = Depends(get_db)):
    """Get the activity history for a user, newest first."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    activities = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == user_id)
        .order_by(ActivityLog.created_at.desc())
        .limit(50)  # Return last 50 activities
        .all()
    )
    return activities

"""
resources.py — Resource Profile API Routes
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import ResourceProfile, User, ActivityLog
from app.schemas.resource import ResourceResponse, ResourceUpdate

router = APIRouter(prefix="/api/resources", tags=["Resources"])


@router.get("/{user_id}", response_model=ResourceResponse)
def get_resources(user_id: int, db: Session = Depends(get_db)):
    """Get the current resource profile for a user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile = db.query(ResourceProfile).filter(ResourceProfile.user_id == user_id).first()
    if not profile:
        # Auto-create a default profile if one doesn't exist
        profile = ResourceProfile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


@router.put("/{user_id}", response_model=ResourceResponse)
def update_resources(user_id: int, update_data: ResourceUpdate, db: Session = Depends(get_db)):
    """Update a user's resource levels."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile = db.query(ResourceProfile).filter(ResourceProfile.user_id == user_id).first()
    if not profile:
        profile = ResourceProfile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    # Only update fields that were provided (not None)
    # This is called a "partial update" — you only send what changed
    changes = []
    if update_data.battery is not None:
        profile.battery = update_data.battery
        changes.append(f"battery→{update_data.battery}%")
    if update_data.connectivity is not None:
        profile.connectivity = update_data.connectivity
        changes.append(f"connectivity→{update_data.connectivity}")
    if update_data.money is not None:
        profile.money = update_data.money
        changes.append(f"money→₹{update_data.money}")
    if update_data.transport is not None:
        profile.transport = update_data.transport
        changes.append(f"transport→{update_data.transport}")
    if update_data.time_available is not None:
        profile.time_available = update_data.time_available
        changes.append(f"time→{update_data.time_available}")

    if changes:
        activity = ActivityLog(
            user_id=user_id,
            action="resource_updated",
            description=f"Updated resources: {', '.join(changes)}"
        )
        db.add(activity)

    db.commit()
    db.refresh(profile)
    return profile

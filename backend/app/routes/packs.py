"""
packs.py — Survival Pack API Routes
"""

import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import SurvivalPack, User, ActivityLog
from app.schemas.pack import PackCreate, PackResponse

router = APIRouter(prefix="/api/packs", tags=["Survival Packs"])


@router.post("/", response_model=PackResponse, status_code=status.HTTP_201_CREATED)
def create_pack(pack_data: PackCreate, db: Session = Depends(get_db)):
    """Create a new survival pack."""
    user = db.query(User).filter(User.id == pack_data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    pack = SurvivalPack(
        user_id=pack_data.user_id,
        name=pack_data.name,
        pack_type=pack_data.pack_type,
        items=json.dumps(pack_data.items),         # Store list as JSON string
        resource_count=len(pack_data.items),
        is_offline_available=pack_data.is_offline_available,
    )
    db.add(pack)

    # Log activity
    activity = ActivityLog(
        user_id=pack_data.user_id,
        action="pack_created",
        description=f"Created survival pack: {pack_data.name}"
    )
    db.add(activity)

    db.commit()
    db.refresh(pack)

    return _pack_to_response(pack)


@router.get("/user/{user_id}", response_model=list[PackResponse])
def get_user_packs(user_id: int, db: Session = Depends(get_db)):
    """Get all survival packs for a user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    packs = db.query(SurvivalPack).filter(SurvivalPack.user_id == user_id).all()
    return [_pack_to_response(p) for p in packs]


@router.get("/{pack_id}", response_model=PackResponse)
def get_pack(pack_id: int, db: Session = Depends(get_db)):
    """Get a specific survival pack by ID."""
    pack = db.query(SurvivalPack).filter(SurvivalPack.id == pack_id).first()
    if not pack:
        raise HTTPException(status_code=404, detail="Pack not found")

    return _pack_to_response(pack)


def _pack_to_response(pack: SurvivalPack) -> dict:
    """Helper to convert pack model to response format (parse JSON items)."""
    return {
        "id": pack.id,
        "user_id": pack.user_id,
        "name": pack.name,
        "pack_type": pack.pack_type,
        "items": json.loads(pack.items) if pack.items else [],
        "resource_count": pack.resource_count,
        "last_synced": pack.last_synced,
        "is_offline_available": pack.is_offline_available,
        "created_at": pack.created_at,
    }

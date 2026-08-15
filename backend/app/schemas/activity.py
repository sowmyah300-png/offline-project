"""
activity.py — Pydantic schemas for Activity Log endpoints.
"""

from pydantic import BaseModel, Field
from datetime import datetime


class ActivityResponse(BaseModel):
    """A single activity entry in the user's history."""
    id: int
    user_id: int
    action: str
    description: str
    created_at: datetime

    model_config = {"from_attributes": True}

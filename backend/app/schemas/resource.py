"""
resource.py — Pydantic schemas for Resource Profile endpoints.
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ResourceResponse(BaseModel):
    """Current resource levels for a user."""
    id: int
    user_id: int
    battery: int
    connectivity: str
    money: float
    transport: str
    time_available: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class ResourceUpdate(BaseModel):
    """Fields for updating resource levels."""
    battery: Optional[int] = Field(None, ge=0, le=100)
    connectivity: Optional[str] = Field(None, examples=["online"])
    money: Optional[float] = Field(None, ge=0)
    transport: Optional[str] = Field(None, examples=["available"])
    time_available: Optional[str] = Field(None, examples=["flexible"])

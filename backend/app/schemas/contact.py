"""
contact.py — Pydantic schemas for Emergency Contact endpoints.
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ContactCreate(BaseModel):
    """Data needed to add a new emergency contact."""
    user_id: int
    name: str = Field(..., min_length=1, max_length=100, examples=["Mom"])
    relationship_type: str = Field(..., min_length=1, max_length=50, examples=["parent"])
    phone: str = Field(..., min_length=5, max_length=20, examples=["+91-9876543210"])
    priority: int = Field(1, ge=1, le=10, examples=[1])        # 1 = highest priority
    is_available: bool = Field(True)


class ContactResponse(BaseModel):
    """Data sent back for each contact."""
    id: int
    user_id: int
    name: str
    relationship_type: str
    phone: str
    priority: int
    is_available: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ContactUpdate(BaseModel):
    """Optional fields for updating a contact."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    relationship_type: Optional[str] = Field(None, min_length=1, max_length=50)
    phone: Optional[str] = Field(None, min_length=5, max_length=20)
    priority: Optional[int] = Field(None, ge=1, le=10)
    is_available: Optional[bool] = None

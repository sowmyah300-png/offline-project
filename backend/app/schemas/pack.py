"""
pack.py — Pydantic schemas for Survival Pack endpoints.
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class PackCreate(BaseModel):
    """Data needed to create a new survival pack."""
    user_id: int
    name: str = Field(..., min_length=1, max_length=100, examples=["Travel Pack"])
    pack_type: str = Field(..., examples=["travel"])  # travel, home, digital, documents
    items: list[str] = Field(default=[], examples=[["passport copy", "emergency cash"]])
    is_offline_available: bool = Field(False)


class PackResponse(BaseModel):
    """Data sent back for each pack."""
    id: int
    user_id: int
    name: str
    pack_type: str
    items: list[str]
    resource_count: int
    last_synced: datetime
    is_offline_available: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PackUpdate(BaseModel):
    """Optional fields for updating a pack."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    items: Optional[list[str]] = None
    is_offline_available: Optional[bool] = None

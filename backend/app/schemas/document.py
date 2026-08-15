"""
document.py — Pydantic schemas for Document Vault endpoints.
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

# Valid document categories
VALID_CATEGORIES = ["identity", "insurance", "travel", "education", "vehicle", "emergency"]


class DocumentCreate(BaseModel):
    """Data needed to add a document to the vault."""
    user_id: int
    name: str = Field(..., min_length=1, max_length=200, examples=["Passport"])
    category: str = Field(..., examples=["identity"])
    expiry_date: Optional[datetime] = None    # null = no expiry (e.g., birth certificate)
    status: str = Field("valid", examples=["valid"])  # valid, expiring_soon, expired


class DocumentResponse(BaseModel):
    """Data sent back for each document."""
    id: int
    user_id: int
    name: str
    category: str
    expiry_date: Optional[datetime]
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DocumentUpdate(BaseModel):
    """Optional fields for updating a document."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    category: Optional[str] = None
    expiry_date: Optional[datetime] = None
    status: Optional[str] = None

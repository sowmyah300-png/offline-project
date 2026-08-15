"""
user.py — Pydantic schemas for User endpoints.

WHAT ARE SCHEMAS?
Schemas define the shape of data going IN and OUT of our API.
- "Create" schemas = what the frontend SENDS to us
- "Response" schemas = what we SEND BACK to the frontend

Pydantic automatically validates the data and returns clear error messages
if something is wrong (e.g., missing email, password too short).
"""

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    """Data needed to create a new user (signup form)."""
    name: str = Field(..., min_length=1, max_length=100, examples=["Sowmya"])
    email: str = Field(..., min_length=5, max_length=255, examples=["sowmya@example.com"])
    password: str = Field(..., min_length=6, max_length=100, examples=["mypassword123"])


class UserLogin(BaseModel):
    """Data needed to log in."""
    email: str = Field(..., examples=["sowmya@example.com"])
    password: str = Field(..., examples=["mypassword123"])


class UserResponse(BaseModel):
    """Data sent back to the frontend after signup/login/profile fetch."""
    id: int
    name: str
    email: str
    created_at: datetime

    # This tells Pydantic to read data from SQLAlchemy model attributes
    # (without this, Pydantic wouldn't know how to convert ORM objects)
    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Optional fields for updating user profile."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[str] = Field(None, min_length=5, max_length=255)

"""
copilot.py — Pydantic Schemas for AI Copilot
"""

from pydantic import BaseModel, Field
from typing import Optional


class CopilotRequest(BaseModel):
    """Input for the copilot chat endpoint."""
    message: str = Field(..., min_length=1, max_length=2000, description="User's message")
    user_id: Optional[int] = Field(None, description="User ID for context")
    resources: Optional[dict] = Field(None, description="Current resource levels")

    model_config = {"from_attributes": True}


class CopilotResponse(BaseModel):
    """Output from the copilot chat endpoint."""
    response: str = Field(..., description="AI/offline response text")
    source: str = Field(..., description="Response source: ai, offline, or hybrid")
    situation: Optional[str] = Field(None, description="Classified situation type")
    actions: list[str] = Field(default_factory=list, description="Actionable steps")

    model_config = {"from_attributes": True}


class ClassifyRequest(BaseModel):
    """Input for situation classification."""
    text: str = Field(..., min_length=1, max_length=1000, description="Free-text situation description")

    model_config = {"from_attributes": True}


class ClassifyResponse(BaseModel):
    """Output from situation classification."""
    situation: str = Field(..., description="Classified situation type")
    source: str = Field(..., description="Classification source: ai or offline")

    model_config = {"from_attributes": True}


class AIStatusResponse(BaseModel):
    """AI service status check."""
    ai_available: bool
    model: str = "gemini-2.0-flash"
    message: str

    model_config = {"from_attributes": True}


class OCRRequest(BaseModel):
    """Input for document OCR."""
    image_base64: str = Field(..., description="Base64-encoded document image")

    model_config = {"from_attributes": True}


class OCRResponse(BaseModel):
    """Output from document OCR."""
    document_type: str = "unknown"
    name: Optional[str] = None
    date: Optional[str] = None
    expiry: Optional[str] = None
    organization: Optional[str] = None
    numbers: list[str] = Field(default_factory=list)
    source: str = "ai"
    error: Optional[str] = None

    model_config = {"from_attributes": True}

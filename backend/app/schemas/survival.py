"""
survival.py — Pydantic schemas for Survival Mode endpoints.

The SurvivalRequest is the main input from the multi-step form.
The SurvivalResponse contains the risk analysis + recommendations.
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


# Valid situation types that the survival engine accepts
VALID_SITUATIONS = [
    "lost", "stranded", "battery_critical", "phone_low_battery",
    "wallet_lost", "vehicle_problem", "lost_document",
    "network_outage", "power_outage", "travel_problem", "custom"
]


class SurvivalRequest(BaseModel):
    """
    Input data from the Survival Mode multi-step form.
    
    Each field corresponds to one step of the wizard:
    Step 1: situation (what's happening)
    Step 2: battery (phone charge level)
    Step 3: money (available cash)
    Step 4: internet (connectivity status)
    Step 5: transport (can you move?)
    Step 6: time_available (how much time do you have?)
    Step 7: trusted_contact (can you reach someone?)
    """
    user_id: int
    situation: str = Field(..., examples=["lost"])
    battery: int = Field(..., ge=0, le=100, examples=[25])       # ge=0: must be >= 0, le=100: must be <= 100
    money: float = Field(..., ge=0, examples=[500.0])             # ge=0: cannot be negative
    internet: bool = Field(False, examples=[False])
    transport: bool = Field(False, examples=[True])
    time_available: str = Field("unknown", examples=["2 hours"])
    trusted_contact: bool = Field(False, examples=[True])


class SurvivalResponse(BaseModel):
    """
    Output from the survival engine.
    
    Contains the risk assessment and four categories of recommendations:
    - do_now: urgent actions to take immediately
    - do_next: actions to take after the urgent ones
    - avoid: things NOT to do
    - when_online: actions for when connectivity returns
    """
    id: int
    user_id: int
    situation: str
    risk_level: str        # CRITICAL, HIGH, MODERATE, LOW
    risk_score: int        # 0-100 (higher = safer)
    summary: Optional[str] = None          # Human-readable analysis summary
    source: Optional[str] = "rules"        # "rules", "ai", or "hybrid"
    do_now: list[str]
    do_next: list[str]
    avoid: list[str]
    when_online: list[str]
    preparation: list[str] = []            # Future preparation tips
    created_at: datetime

    model_config = {"from_attributes": True}

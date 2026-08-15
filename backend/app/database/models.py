"""
models.py — SQLAlchemy ORM Models

These classes define the structure of our database tables.
Each class = one table. Each attribute = one column.

RELATIONSHIPS:
- Every model has a user_id foreign key (except User itself)
- User has a one-to-many relationship with all other models
  (one user can have many contacts, documents, etc.)

COLUMN TYPES:
- Integer: whole numbers (IDs, scores)
- String: text (names, emails)
- Float: decimal numbers (money, percentages)
- Boolean: true/false
- DateTime: dates and times
- Text: long text (JSON strings, descriptions)
"""

from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database.database import Base


def utc_now():
    """Helper to get current UTC time. Used as default for created_at/updated_at."""
    return datetime.now(timezone.utc)


class User(Base):
    """
    User table — stores account information.
    
    The hashed_password column stores a bcrypt hash, NEVER the plain-text password.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    # Relationships — lets us access user.contacts, user.packs, etc.
    survival_events = relationship("SurvivalEvent", back_populates="user", cascade="all, delete-orphan")
    contacts = relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    packs = relationship("SurvivalPack", back_populates="user", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="user", cascade="all, delete-orphan")
    resource_profile = relationship("ResourceProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    activities = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")


class SurvivalEvent(Base):
    """
    Stores each survival analysis that a user runs.
    
    The 'recommendations' column stores JSON text with the analysis results
    (do_now, do_next, avoid, when_online lists).
    """
    __tablename__ = "survival_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    situation = Column(String(100), nullable=False)       # e.g., "lost", "stranded"
    battery = Column(Integer, default=100)                 # 0-100 percentage
    money = Column(Float, default=0.0)                     # available money
    internet = Column(Boolean, default=False)              # is internet available?
    transport = Column(Boolean, default=False)             # is transport available?
    time_available = Column(String(50), default="unknown") # e.g., "30 min", "2 hours"
    trusted_contact = Column(Boolean, default=False)       # can reach a trusted person?
    risk_level = Column(String(20), nullable=False)        # CRITICAL, HIGH, MODERATE, LOW
    risk_score = Column(Integer, nullable=False)           # 0-100 (lower = more danger)
    recommendations = Column(Text, nullable=False)         # JSON string with advice
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="survival_events")


class EmergencyContact(Base):
    """
    Emergency contacts that a user can reach in a crisis.
    Priority 1 = most important contact.
    """
    __tablename__ = "emergency_contacts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    relationship_type = Column(String(50), nullable=False)  # e.g., "parent", "friend"
    phone = Column(String(20), nullable=False)
    priority = Column(Integer, default=1)                    # 1 = highest priority
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="contacts")


class SurvivalPack(Base):
    """
    Pre-built resource packs for different scenarios.
    
    The 'items' column stores a JSON string listing pack contents.
    Example: '["passport copy", "emergency cash", "phone charger"]'
    """
    __tablename__ = "survival_packs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    pack_type = Column(String(50), nullable=False)          # travel, home, digital, documents
    items = Column(Text, default="[]")                       # JSON array of items
    resource_count = Column(Integer, default=0)
    last_synced = Column(DateTime, default=utc_now)
    is_offline_available = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="packs")


class Document(Base):
    """
    Important documents stored in the vault.
    
    Status can be: 'valid', 'expiring_soon', 'expired'
    Category examples: identity, insurance, travel, education, vehicle, emergency
    """
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False)
    expiry_date = Column(DateTime, nullable=True)           # null = no expiry
    status = Column(String(20), default="valid")
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="documents")


class ResourceProfile(Base):
    """
    Current resource levels for a user.
    
    This is a ONE-TO-ONE relationship with User (each user has exactly one profile).
    Updated whenever the user changes their resource status.
    """
    __tablename__ = "resource_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    battery = Column(Integer, default=100)                  # 0-100
    connectivity = Column(String(20), default="online")     # online, offline, limited
    money = Column(Float, default=0.0)
    transport = Column(String(50), default="available")     # available, limited, none
    time_available = Column(String(50), default="flexible") # flexible, limited, urgent
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="resource_profile")


class ActivityLog(Base):
    """
    Tracks user actions for the activity history page.
    
    Examples:
    - action: "survival_plan_created", description: "Created survival plan for Lost situation"
    - action: "contact_added", description: "Added emergency contact: Mom"
    """
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String(100), nullable=False)
    description = Column(String(500), nullable=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="activities")

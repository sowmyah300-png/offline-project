# AEGIS Database Documentation

## Overview

AEGIS uses **SQLAlchemy 2.0** ORM with **SQLite** (development) or **PostgreSQL** (production). All models are defined in `backend/app/database/models.py`.

## Models

### User
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment primary key |
| name | String(100) | User's display name |
| email | String(100) | Unique email address |
| hashed_password | String(200) | bcrypt hash (never exposed via API) |
| created_at | DateTime | Account creation timestamp |

### ResourceProfile
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| battery | Integer | Battery percentage (0-100) |
| connectivity | String | "online", "limited", "offline" |
| money | Float | Available cash/digital balance |
| transport | String | "available", "limited", "none" |
| time_available | String | e.g., "2 hours", "flexible" |

### SurvivalEvent
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| situation | String | Situation type (e.g., "lost", "wallet_lost") |
| risk_level | String | "LOW", "MEDIUM", "HIGH", "CRITICAL" |
| risk_score | Integer | 0-100 safety score |
| do_now | JSON | Immediate action steps |
| do_next | JSON | Follow-up action steps |
| avoid | JSON | Things to avoid |
| when_online | JSON | Steps for when connectivity returns |
| summary | Text | Human-readable summary |
| source | String | "rules", "ai", or "hybrid" |
| preparation | JSON | Future preparation tips |
| created_at | DateTime | Analysis timestamp |

### EmergencyContact
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| name | String(100) | Contact's name |
| phone | String(20) | Phone number |
| relationship | String(50) | e.g., "parent", "friend", "colleague" |
| is_primary | Boolean | Whether this is the primary emergency contact |

### Document
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| name | String(200) | Document name |
| category | String(50) | "identity", "insurance", "travel", etc. |
| status | String(20) | "valid", "expired", "pending" |
| expiry_date | Date | Expiration date (nullable) |
| created_at | DateTime | Upload timestamp |

### SurvivalPack
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| name | String(200) | Pack name |
| description | Text | Pack description |
| items | JSON | List of items in the pack |
| is_offline_available | Boolean | Whether pack data is cached offline |

### ActivityLog
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | Auto-increment |
| user_id | Integer (FK) | References User.id |
| action | String(50) | Action type |
| description | Text | Human-readable description |
| created_at | DateTime | Timestamp |

## Relationships

- User → ResourceProfile (one-to-one)
- User → SurvivalEvent (one-to-many)
- User → EmergencyContact (one-to-many)
- User → Document (one-to-many)
- User → SurvivalPack (one-to-many)
- User → ActivityLog (one-to-many)

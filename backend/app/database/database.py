"""
database.py — SQLAlchemy Database Setup

This file creates:
1. The database ENGINE — the connection to our SQLite database
2. The SESSION — used to talk to the database in each request
3. The BASE class — all our models inherit from this

HOW IT WORKS:
- When FastAPI starts, it calls create_tables() to create all tables
- Each API request gets its own database session via get_db()
- The session is automatically closed when the request finishes
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get the database URL from environment variables
# Default: SQLite database file called 'aegis.db' in the backend folder
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./aegis.db")

# Create the database engine
# - check_same_thread=False is needed for SQLite to work with FastAPI
#   (SQLite normally only allows one thread, but FastAPI uses multiple)
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
    echo=False,  # Set to True to see SQL queries in the console (useful for debugging)
)

# Create a session factory
# - autocommit=False means we control when changes are saved
# - autoflush=False means we control when changes are sent to the database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Base class for all our database models
class Base(DeclarativeBase):
    pass


def create_tables():
    """
    Create all database tables.
    Called once when the app starts.
    If tables already exist, this does nothing (safe to call multiple times).
    """
    Base.metadata.create_all(bind=engine)


def get_db():
    """
    Get a database session for a request.
    
    This is a 'dependency' — FastAPI calls it automatically for each request
    that needs database access. The 'yield' keyword means:
    1. Create a session
    2. Give it to the route handler
    3. After the route handler finishes, close the session
    
    Usage in routes:
        @router.get("/example")
        def example(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

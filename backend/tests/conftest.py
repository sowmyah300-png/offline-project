"""
conftest.py — Pytest Configuration & Fixtures

Provides:
- Test database (SQLite in-memory)
- Test client (FastAPI TestClient)
- Isolated test sessions that rollback after each test
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database.database import Base, get_db
from app.main import app


# Create an in-memory SQLite database for testing
TEST_DATABASE_URL = "sqlite:///./test_aegis.db"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """Override the database dependency with test database."""
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


# Override the app's database dependency
app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_database():
    """Create tables before each test and drop after."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    """Provide a TestClient for API tests."""
    return TestClient(app)


@pytest.fixture
def test_user(client):
    """Create and return a test user."""
    response = client.post("/api/users/", json={
        "name": "Test User",
        "email": "test@aegis.com",
        "password": "TestPass123",
    })
    assert response.status_code == 201
    return response.json()

"""
test_users.py — User API Tests

Tests:
- User creation (signup)
- Duplicate email rejection
- Login with correct credentials
- Login with wrong credentials
- User profile retrieval
- Input validation
"""


def test_create_user(client):
    """Test successful user creation."""
    response = client.post("/api/users/", json={
        "name": "Alice",
        "email": "alice@example.com",
        "password": "SecurePass123",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Alice"
    assert data["email"] == "alice@example.com"
    assert "id" in data
    # Password should NEVER be returned
    assert "password" not in data
    assert "hashed_password" not in data


def test_duplicate_email_rejected(client, test_user):
    """Test that duplicate emails are rejected."""
    response = client.post("/api/users/", json={
        "name": "Another User",
        "email": "test@aegis.com",  # Same as test_user
        "password": "AnotherPass123",
    })
    assert response.status_code == 400


def test_login_success(client, test_user):
    """Test successful login with correct credentials."""
    response = client.post("/api/users/login", json={
        "email": "test@aegis.com",
        "password": "TestPass123",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@aegis.com"
    assert data["name"] == "Test User"


def test_login_wrong_password(client, test_user):
    """Test login with wrong password returns 401."""
    response = client.post("/api/users/login", json={
        "email": "test@aegis.com",
        "password": "WrongPassword",
    })
    assert response.status_code == 401


def test_login_nonexistent_user(client):
    """Test login with nonexistent email returns 401."""
    response = client.post("/api/users/login", json={
        "email": "nobody@example.com",
        "password": "Whatever123",
    })
    assert response.status_code == 401


def test_get_user_profile(client, test_user):
    """Test retrieving a user's profile by ID."""
    user_id = test_user["id"]
    response = client.get(f"/api/users/{user_id}")
    assert response.status_code == 200
    assert response.json()["name"] == "Test User"


def test_get_nonexistent_user(client):
    """Test retrieving a nonexistent user returns 404."""
    response = client.get("/api/users/99999")
    assert response.status_code == 404

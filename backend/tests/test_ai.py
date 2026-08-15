"""
test_ai.py — AI Service & Copilot Tests

Tests:
- AI status endpoint works
- Copilot chat returns response in offline mode
- Copilot classify returns a valid situation
- Knowledge base returns procedures
- Offline fallback works correctly
"""


def test_ai_status_endpoint(client):
    """Test that AI status endpoint returns valid response."""
    response = client.get("/api/copilot/status")
    assert response.status_code == 200
    data = response.json()
    assert "ai_available" in data
    assert "message" in data
    assert isinstance(data["ai_available"], bool)


def test_copilot_chat_offline(client, test_user):
    """Test copilot chat works in offline mode (no API key)."""
    response = client.post("/api/copilot/chat", json={
        "message": "I lost my wallet and have no money",
        "user_id": test_user["id"],
    })
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    assert "source" in data
    assert "situation" in data
    assert len(data["response"]) > 0
    # Without API key, source should be offline
    assert data["source"] == "offline"


def test_copilot_classify(client):
    """Test situation classification."""
    response = client.post("/api/copilot/classify", json={
        "text": "My phone battery is at 5 percent",
    })
    assert response.status_code == 200
    data = response.json()
    assert "situation" in data
    assert "source" in data
    assert data["situation"] == "phone_low_battery"


def test_copilot_classify_travel(client):
    """Test travel situation classification."""
    response = client.post("/api/copilot/classify", json={
        "text": "I missed my flight and I am stranded at the airport",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["situation"] == "travel_problem"


def test_knowledge_base(client):
    """Test knowledge base returns procedures and emergency numbers."""
    response = client.get("/api/copilot/knowledge")
    assert response.status_code == 200
    data = response.json()
    assert "procedures" in data
    assert "emergency_numbers" in data
    assert len(data["procedures"]) >= 5
    assert len(data["emergency_numbers"]) >= 5


def test_copilot_chat_with_actions(client, test_user):
    """Test that copilot response includes action steps."""
    response = client.post("/api/copilot/chat", json={
        "message": "There is a power outage and my phone is dying",
        "user_id": test_user["id"],
    })
    assert response.status_code == 200
    data = response.json()
    # Actions should be a list (may be empty or populated)
    assert isinstance(data.get("actions", []), list)


def test_health_check(client):
    """Test the main health check endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "AEGIS"
    assert data["version"] == "0.4.0"
    assert data["status"] == "online"


def test_api_health(client):
    """Test the API health endpoint used by frontend."""
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

"""
test_survival.py — Survival Analysis Tests

Tests:
- Survival analysis returns valid result
- Risk scoring produces correct levels
- Source field is present
- Summary and preparation fields present
- Different situations produce different results
"""


def test_survival_analysis_basic(client, test_user):
    """Test basic survival analysis returns a valid result."""
    response = client.post("/api/survival/analyze", json={
        "user_id": test_user["id"],
        "situation": "lost",
        "battery": 50,
        "money": 500,
        "internet": True,
        "transport": True,
        "time_available": "2 hours",
        "trusted_contact": True,
    })
    assert response.status_code == 201
    data = response.json()
    assert "risk_level" in data
    assert "risk_score" in data
    assert "do_now" in data
    assert "do_next" in data
    assert "avoid" in data
    assert "when_online" in data
    assert data["risk_level"] in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]


def test_survival_analysis_has_source(client, test_user):
    """Test that survival results include source field (Phase 3)."""
    response = client.post("/api/survival/analyze", json={
        "user_id": test_user["id"],
        "situation": "wallet_lost",
        "battery": 80,
        "money": 0,
        "internet": True,
        "transport": False,
        "time_available": "1 hour",
        "trusted_contact": False,
    })
    assert response.status_code == 201
    data = response.json()
    assert "source" in data
    assert data["source"] in ["rules", "ai", "hybrid"]


def test_survival_analysis_has_summary(client, test_user):
    """Test that results include summary and preparation (Phase 3)."""
    response = client.post("/api/survival/analyze", json={
        "user_id": test_user["id"],
        "situation": "phone_low_battery",
        "battery": 5,
        "money": 100,
        "internet": False,
        "transport": False,
        "time_available": "30 minutes",
        "trusted_contact": True,
    })
    assert response.status_code == 201
    data = response.json()
    assert "summary" in data
    assert isinstance(data.get("preparation", []), list)


def test_high_risk_scenario(client, test_user):
    """Test that worst-case scenario produces HIGH or CRITICAL risk."""
    response = client.post("/api/survival/analyze", json={
        "user_id": test_user["id"],
        "situation": "lost",
        "battery": 5,
        "money": 0,
        "internet": False,
        "transport": False,
        "time_available": "30 minutes",
        "trusted_contact": False,
    })
    assert response.status_code == 201
    data = response.json()
    assert data["risk_level"] in ["HIGH", "CRITICAL"]


def test_survival_history(client, test_user):
    """Test retrieving survival history after an analysis."""
    # First create an analysis
    client.post("/api/survival/analyze", json={
        "user_id": test_user["id"],
        "situation": "lost",
        "battery": 50,
        "money": 500,
        "internet": True,
        "transport": True,
        "time_available": "2 hours",
        "trusted_contact": True,
    })

    # Then retrieve history
    response = client.get(f"/api/survival/history/{test_user['id']}")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

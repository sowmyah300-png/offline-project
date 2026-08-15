"""Final QA verification script for AEGIS Phase 4."""
import urllib.request
import json

def api(method, url, data=None):
    req = urllib.request.Request(
        f"http://127.0.0.1:8000{url}",
        method=method,
        headers={"Content-Type": "application/json"},
    )
    if data:
        req.data = json.dumps(data).encode()
    try:
        r = urllib.request.urlopen(req)
        return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())
    except Exception as e:
        return 0, str(e)


print("=== PHASE 4 FINAL QA ===")
print()

# 1. Health
s, d = api("GET", "/")
print(f"[1] Health: {s} | version={d.get('version')}")

# 2. API Health
s, d = api("GET", "/api/health")
print(f"[2] API Health: {s}")

# 3. Security headers
resp = urllib.request.urlopen("http://127.0.0.1:8000/")
headers = dict(resp.headers)
sec = ["X-Content-Type-Options", "X-Frame-Options", "X-XSS-Protection", "Referrer-Policy"]
missing = [h for h in sec if h not in headers]
print(f"[3] Security Headers: {'ALL PRESENT' if not missing else 'MISSING: ' + str(missing)}")

# 4. Signup
s, d = api("POST", "/api/users/", {"name": "QA User", "email": "qa@test.com", "password": "Test123!"})
uid = d.get("id", 0)
print(f"[4] Signup: {s} | id={uid}")
has_pw = "hashed_password" in str(d) or "password" in d
print(f"    Password exposed: {has_pw}")

# 5. Duplicate email
s, d = api("POST", "/api/users/", {"name": "Dup", "email": "qa@test.com", "password": "Test123!"})
print(f"[5] Duplicate: {s} (expected 400)")

# 6. Login
s, d = api("POST", "/api/users/login", {"email": "qa@test.com", "password": "Test123!"})
print(f"[6] Login: {s}")

# 7. Wrong password
s, d = api("POST", "/api/users/login", {"email": "qa@test.com", "password": "wrong"})
print(f"[7] Wrong PW: {s} (expected 401)")

# 8. Survival
s, d = api("POST", "/api/survival/analyze", {
    "user_id": uid, "situation": "lost", "battery": 10, "money": 0,
    "internet": False, "transport": False, "time_available": "30 min", "trusted_contact": False,
})
print(f"[8] Survival: {s} | risk={d.get('risk_level')} source={d.get('source')}")

# 9. Copilot
s, d = api("POST", "/api/copilot/chat", {"message": "My wallet was stolen", "user_id": uid})
print(f"[9] Copilot: {s} | source={d.get('source')} situation={d.get('situation')}")

# 10. Classify
s, d = api("POST", "/api/copilot/classify", {"text": "phone battery dying"})
print(f"[10] Classify: {s} | {d.get('situation')}")

# 11. AI Status
s, d = api("GET", "/api/copilot/status")
print(f"[11] AI Status: {s} | available={d.get('ai_available')}")

# 12. Knowledge
s, d = api("GET", "/api/copilot/knowledge")
procs = len(d.get("procedures", []))
nums = len(d.get("emergency_numbers", []))
print(f"[12] Knowledge: {s} | {procs} procedures, {nums} numbers")

# 13. Create contact
s, d = api("POST", "/api/contacts/", {
    "user_id": uid, "name": "Mom", "relationship_type": "parent",
    "phone": "9876543210", "priority": 1, "is_available": True,
})
print(f"[13] Contact: {s}")

# 14. Create document
s, d = api("POST", "/api/documents/", {
    "user_id": uid, "name": "Aadhaar", "category": "identity", "status": "valid",
})
print(f"[14] Document: {s}")

# 15. 404 handler
s, d = api("GET", "/api/users/99999")
print(f"[15] 404: {s} | error format ok: {'detail' in str(d)}")

# 16. Survival history
s, d = api("GET", f"/api/survival/history/{uid}")
print(f"[16] History: {s} | count={len(d) if isinstance(d, list) else 0}")

print()
print("=== ALL 16 QA CHECKS COMPLETE ===")

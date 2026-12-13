import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
os.environ.update(MONGO_URL="mongomock", JWT_SECRET="test-secret")
from fastapi.testclient import TestClient
from classifier import classify
from server import app

SPAM = "URGENT: Verify your account immediately! Click here http://bit.ly/x1 to claim your free prize. Send your password now."
HAM = "Hi team, attached are the meeting notes from Tuesday. Let's review them at our 3pm sync tomorrow. Thanks, Priya"

def test_spam(): r = classify("WINNER!!!", SPAM); assert r["classification"] == "SPAM" and r["suspicious_urls"]
def test_ham(): r = classify("Meeting notes", HAM); assert r["classification"] == "NOT SPAM" and r["spam_probability"] < 35

def test_api_flow_and_isolation():
    with TestClient(app) as c:
        _flow(c)

def _flow(c):
    assert c.post("/api/analyze", json={"subject": "a", "content": SPAM}).status_code == 401
    t1 = c.post("/api/auth/signup", json={"name": "Ann", "email": "a@x.com", "password": "password1"}).json()["access_token"]
    t2 = c.post("/api/auth/signup", json={"name": "Bob", "email": "b@x.com", "password": "password1"}).json()["access_token"]
    h1, h2 = {"Authorization": f"Bearer {t1}"}, {"Authorization": f"Bearer {t2}"}
    assert c.post("/api/auth/signup", json={"name": "Ann", "email": "a@x.com", "password": "password1"}).status_code == 409
    assert c.post("/api/analyze", json={"subject": "s", "content": "short"}, headers=h1).status_code == 422
    a = c.post("/api/analyze", json={"subject": "Prize", "content": SPAM}, headers=h1).json()
    c.post("/api/analyze", json={"subject": "Notes", "content": HAM}, headers=h1)
    s = c.get("/api/stats", headers=h1).json(); assert (s["total"], s["spam"], s["not_spam"]) == (2, 1, 1)
    assert c.get("/api/stats", headers=h2).json()["total"] == 0
    assert c.get(f"/api/history/{a['id']}", headers=h2).status_code == 404
    assert c.delete("/api/history", headers=h1).json()["deleted"] == 2
    assert c.get("/api/status").status_code == 200

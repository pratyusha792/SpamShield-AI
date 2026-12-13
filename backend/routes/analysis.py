
import uuid
import json

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException

from classifier import classify
from lib.db import get_db
from lib.security import current_user
from models.schemas import AnalyzeIn, AnalysisOut, StatsOut, DayStat


router = APIRouter(prefix="/api", tags=["analysis"])

JSON_FIELDS = (
    "suspicious_phrases",
    "urls",
    "suspicious_urls",
    "reasons",
)


def _out(row):
    d = dict(row)

    for key in JSON_FIELDS:
        value = d.get(key)

        if isinstance(value, str):
            d[key] = json.loads(value or "[]")
        elif value is None:
            d[key] = []
        else:
            d[key] = value

    # Keep older database records compatible
    d["message_type"] = d.get("message_type") or "EMAIL"

    d.pop("user_id", None)

    return AnalysisOut(**d)


# --------------------------------------------------
# ANALYZE EMAIL OR SMS
# --------------------------------------------------

@router.post("/analyze", response_model=AnalysisOut, status_code=201)
def analyze(body: AnalyzeIn, user=Depends(current_user)):

    if not body.content.strip():
        raise HTTPException(422, "Message content cannot be blank")

    message_type = body.message_type.upper()

    # Pass the selected message type to the classifier
    res = classify(
        body.subject if message_type == "EMAIL" else "",
        body.content,
        message_type
    )

    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "subject": (
            body.subject.strip() or "(no subject)"
            if message_type == "EMAIL"
            else "(SMS message)"
        ),
        "content": body.content,
        "message_type": message_type,
        **res,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    with get_db() as db:
        db.execute(
            """INSERT INTO analyses
            (id, user_id, subject, content, message_type,
             classification, spam_probability, risk_level,
             suspicious_phrases, urls, suspicious_urls,
             reasons, explanation, engine, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                doc["id"],
                doc["user_id"],
                doc["subject"],
                doc["content"],
                doc["message_type"],
                doc["classification"],
                doc["spam_probability"],
                doc["risk_level"],
                json.dumps(doc["suspicious_phrases"]),
                json.dumps(doc["urls"]),
                json.dumps(doc["suspicious_urls"]),
                json.dumps(doc["reasons"]),
                doc["explanation"],
                doc["engine"],
                doc["created_at"]
            )
        )

    return _out(doc)


# --------------------------------------------------
# ANALYSIS HISTORY
# --------------------------------------------------

@router.get("/history", response_model=list[AnalysisOut])
def history(user=Depends(current_user)):

    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM analyses WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],)
        ).fetchall()

    return [_out(r) for r in rows]


@router.get("/history/{analysis_id}", response_model=AnalysisOut)
def history_item(analysis_id: str, user=Depends(current_user)):

    with get_db() as db:
        row = db.execute(
            "SELECT * FROM analyses WHERE id=? AND user_id=?",
            (analysis_id, user["id"])
        ).fetchone()

    if not row:
        raise HTTPException(404, "Analysis not found")

    return _out(row)


# --------------------------------------------------
# CLEAR HISTORY
# --------------------------------------------------

@router.delete("/history")
def clear_history(user=Depends(current_user)):

    with get_db() as db:
        cur = db.execute(
            "DELETE FROM analyses WHERE user_id=?",
            (user["id"],)
        )

        return {"deleted": cur.rowcount}


# --------------------------------------------------
# DASHBOARD STATISTICS
# --------------------------------------------------

@router.get("/stats", response_model=StatsOut)
def stats(user=Depends(current_user)):

    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM analyses WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],)
        ).fetchall()

    docs = [dict(r) for r in rows]

    spam = sum(d["classification"] == "SPAM" for d in docs)

    not_spam = sum(
        d["classification"] == "NOT SPAM"
        for d in docs
    )

    today = datetime.now(timezone.utc).date()

    days = {
        (today - timedelta(days=i)).isoformat(): [0, 0]
        for i in range(13, -1, -1)
    }

    for d in docs:
        k = d["created_at"][:10]

        if k in days:
            if d["classification"] == "SPAM":
                days[k][0] += 1
            elif d["classification"] == "NOT SPAM":
                days[k][1] += 1

    return StatsOut(
        total=len(docs),
        spam=spam,
        not_spam=not_spam,
        spam_rate=round(100 * spam / len(docs), 1) if docs else 0.0,
        daily=[
            DayStat(date=k, spam=v[0], not_spam=v[1])
            for k, v in days.items()
        ],
        recent=[_out(d) for d in docs[:6]]
    )

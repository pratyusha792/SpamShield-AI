import os
import datetime as dt
import bcrypt
import jwt

from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .db import get_db

load_dotenv()

bearer = HTTPBearer(auto_error=False)

def _secret():
    secret = os.getenv("JWT_SECRET")

    if not secret:
        raise RuntimeError(
            "JWT_SECRET is missing. Please configure it in your environment."
        )

    return secret


def hash_pw(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def check_pw(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(user_id: str) -> str:
    exp = dt.datetime.now(dt.timezone.utc) + dt.timedelta(
        hours=float(os.getenv("JWT_EXPIRE_HOURS", "12"))
    )

    return jwt.encode(
        {"sub": user_id, "exp": exp},
        _secret(),
        algorithm="HS256"
    )


def current_user(
    cred: HTTPAuthorizationCredentials = Depends(bearer)
) -> dict:
    if not cred:
        raise HTTPException(401, "Not authenticated")

    try:
        uid = jwt.decode(
            cred.credentials,
            _secret(),
            algorithms=["HS256"]
        )["sub"]

    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")

    with get_db() as db:
        row = db.execute(
            "SELECT id, name, email, password FROM users WHERE id = ?",
            (uid,)
        ).fetchone()

    if not row:
        raise HTTPException(401, "User no longer exists")

    return dict(row)

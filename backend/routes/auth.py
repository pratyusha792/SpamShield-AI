
import uuid
import sqlite3
import time
from collections import defaultdict
from threading import Lock

from fastapi import APIRouter, Depends, HTTPException, Request

from lib.db import get_db
from lib.security import hash_pw, check_pw, make_token, current_user
from models.schemas import SignupIn, LoginIn, TokenOut, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Basic in-memory login rate limiter
login_attempts = defaultdict(list)
login_lock = Lock()

MAX_ATTEMPTS = 5
WINDOW_SECONDS = 300


def _out(u):
    return UserOut(id=u["id"], name=u["name"], email=u["email"])


def _check_login_limit(ip: str):
    now = time.time()

    with login_lock:
        attempts = [
            t for t in login_attempts[ip]
            if now - t < WINDOW_SECONDS
        ]

        login_attempts[ip] = attempts

        if len(attempts) >= MAX_ATTEMPTS:
            raise HTTPException(
                status_code=429,
                detail="Too many login attempts. Please try again after 5 minutes."
            )

        attempts.append(now)


@router.post("/signup", response_model=TokenOut, status_code=201)
def signup(body: SignupIn):
    u = {
        "id": str(uuid.uuid4()),
        "name": body.name.strip(),
        "email": body.email.lower(),
        "password": hash_pw(body.password)
    }

    try:
        with get_db() as db:
            db.execute(
                "INSERT INTO users(id,name,email,password) VALUES(?,?,?,?)",
                (u["id"], u["name"], u["email"], u["password"])
            )
    except sqlite3.IntegrityError:
        raise HTTPException(
            409,
            "An account with this email already exists"
        )

    return TokenOut(
        access_token=make_token(u["id"]),
        user=_out(u)
    )


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, request: Request):
    ip = request.client.host if request.client else "unknown"

    _check_login_limit(ip)

    with get_db() as db:
        row = db.execute(
            "SELECT * FROM users WHERE email = ? COLLATE NOCASE",
            (body.email.lower(),)
        ).fetchone()

    u = dict(row) if row else None

    if not u or not check_pw(body.password, u["password"]):
        raise HTTPException(401, "Incorrect email or password")

    with login_lock:
        login_attempts.pop(ip, None)

    return TokenOut(
        access_token=make_token(u["id"]),
        user=_out(u)
    )


@router.get("/me", response_model=UserOut)
def me(user=Depends(current_user)):
    return _out(user)

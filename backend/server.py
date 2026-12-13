import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from lib.db import init_db
from routes import auth, analysis

@asynccontextmanager
async def lifespan(_):
    init_db()
    yield

app = FastAPI(title="SpamShield AI API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router)
app.include_router(analysis.router)

@app.get("/api/status", tags=["system"])
def status():
    try:
        init_db()
        return {"status": "ok", "database": "connected (SQLite)", "engine": "rule-based v1"}
    except Exception:
        return {"status": "degraded", "database": "unreachable", "engine": "rule-based v1"}

@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

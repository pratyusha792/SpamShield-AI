# SpamShield AI (SQLite edition)

Email spam detection workspace with React + Vite frontend and FastAPI backend.
The backend uses a local SQLite database; MongoDB is not required.

## Run on Windows (VS Code)

### 1. Backend terminal
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn server:app --host 127.0.0.1 --port 8001 --reload
```

If PowerShell blocks activation:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

API docs: http://localhost:8001/docs

### 2. Frontend terminal
Open a second terminal in the project root:
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

SQLite creates `backend/spamshield.db` automatically on first backend startup.
No MongoDB installation or separate database service is needed.

## Notes
- The classifier is a local explainable rule-based engine, not a trained ML model.
- User accounts and email analysis history are stored in the local SQLite database.
- Keep `backend/.env` secrets private. The application has a local-development fallback JWT secret; set your own `JWT_SECRET` before deployment.

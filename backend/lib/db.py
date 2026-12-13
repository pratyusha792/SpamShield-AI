
import os
import sqlite3
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

DB_PATH = Path(
    os.getenv(
        "SQLITE_PATH",
        str(Path(__file__).resolve().parents[1] / "spamshield.db")
    )
)


def get_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(
        DB_PATH,
        check_same_thread=False
    )

    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as db:

        db.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE COLLATE NOCASE,
            password TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS analyses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            subject TEXT NOT NULL,
            content TEXT NOT NULL,
            classification TEXT NOT NULL,
            spam_probability REAL NOT NULL,
            risk_level TEXT NOT NULL,
            suspicious_phrases TEXT NOT NULL,
            urls TEXT NOT NULL,
            suspicious_urls TEXT NOT NULL,
            reasons TEXT NOT NULL,
            explanation TEXT NOT NULL,
            engine TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_analyses_user_created
        ON analyses(user_id, created_at DESC);
        """)

        # Safely add message_type to existing databases.
        columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(analyses)"
            ).fetchall()
        }

        if "message_type" not in columns:
            db.execute("""
                ALTER TABLE analyses
                ADD COLUMN message_type TEXT NOT NULL DEFAULT 'EMAIL'
            """)

        # Index for faster message-type analytics.
        db.execute("""
            CREATE INDEX IF NOT EXISTS idx_analyses_user_type
            ON analyses(user_id, message_type, created_at DESC)
        """)

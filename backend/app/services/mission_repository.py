"""Small SQLite repository with a deployment-friendly DATABASE_URL seam.

SQLite is the zero-configuration default. A PostgreSQL adapter can replace this
repository later without changing the mission API or service boundary.
"""

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4


class MissionRepository:
    def __init__(self, database_url: str | None = None):
        url = database_url or os.getenv("DATABASE_URL", "sqlite:///./astraplan.db")
        if not url.startswith("sqlite:///"):
            raise ValueError("Only sqlite DATABASE_URL is supported by the built-in repository")
        self.path = Path(url.removeprefix("sqlite:///"))
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize()

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.path)
        connection.row_factory = sqlite3.Row
        return connection

    def _initialize(self) -> None:
        with self._connect() as connection:
            connection.execute("CREATE TABLE IF NOT EXISTS missions (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, payload TEXT NOT NULL)")

    def create(self, mission: dict[str, Any]) -> dict[str, Any]:
        mission_id = str(uuid4())
        created_at = datetime.now(timezone.utc).isoformat()
        with self._connect() as connection:
            connection.execute("INSERT INTO missions (id, created_at, payload) VALUES (?, ?, ?)", (mission_id, created_at, json.dumps(mission)))
        return {"id": mission_id, "created_at": created_at, "mission": mission}

    def list(self) -> list[dict[str, Any]]:
        with self._connect() as connection:
            rows = connection.execute("SELECT id, created_at, payload FROM missions ORDER BY created_at DESC").fetchall()
        return [{"id": row["id"], "created_at": row["created_at"], "mission": json.loads(row["payload"])} for row in rows]

    def get(self, mission_id: str) -> dict[str, Any] | None:
        with self._connect() as connection:
            row = connection.execute("SELECT id, created_at, payload FROM missions WHERE id = ?", (mission_id,)).fetchone()
        return None if row is None else {"id": row["id"], "created_at": row["created_at"], "mission": json.loads(row["payload"])}

    def delete(self, mission_id: str) -> bool:
        with self._connect() as connection:
            result = connection.execute("DELETE FROM missions WHERE id = ?", (mission_id,))
        return result.rowcount > 0

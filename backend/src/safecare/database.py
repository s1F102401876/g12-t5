"""SQLiteデータベースモジュール"""

import sqlite3
from datetime import datetime
from pathlib import Path

from safecare.config import settings


class Database:
    """SQLiteデータベースクラス"""

    def __init__(self, db_path: str | None = None):
        if db_path is None:
            db_path = settings.DATABASE_PATH
        self.db_path = db_path
        self._ensure_directory()
        self._init_database()

    def _ensure_directory(self):
        """データベースディレクトリの存在確認"""
        db_dir = Path(self.db_path).parent
        db_dir.mkdir(parents=True, exist_ok=True)

    def _init_database(self):
        """データベースの初期化"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            # イベントテーブルの作成
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_type TEXT NOT NULL,
                    room_id TEXT NOT NULL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    confidence REAL,
                    details TEXT,
                    acknowledged BOOLEAN DEFAULT FALSE,
                    acknowledged_at DATETIME,
                    acknowledged_by TEXT
                )
            """)

            # インデックスの作成
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_events_timestamp
                ON events(timestamp)
            """)

            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_events_room_id
                ON events(room_id)
            """)

            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_events_event_type
                ON events(event_type)
            """)

            conn.commit()

    def insert_event(
        self,
        event_type: str,
        room_id: str,
        confidence: float | None = None,
        details: str | None = None,
    ) -> int:
        """イベントを挿入"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO events (event_type, room_id, confidence, details)
                VALUES (?, ?, ?, ?)
            """,
                (event_type, room_id, confidence, details),
            )
            conn.commit()
            return cursor.lastrowid

    def get_events(
        self,
        limit: int = 100,
        offset: int = 0,
        room_id: str | None = None,
        event_type: str | None = None,
        start_date: datetime | None = None,
        end_date: datetime | None = None,
    ) -> list[dict]:
        """イベントを取得"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            query = "SELECT * FROM events WHERE 1=1"
            params = []

            if room_id:
                query += " AND room_id = ?"
                params.append(room_id)

            if event_type:
                query += " AND event_type = ?"
                params.append(event_type)

            if start_date:
                query += " AND timestamp >= ?"
                params.append(start_date.isoformat())

            if end_date:
                query += " AND timestamp <= ?"
                params.append(end_date.isoformat())

            query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?"
            params.extend([limit, offset])

            cursor.execute(query, params)
            rows = cursor.fetchall()

            return [dict(row) for row in rows]

    def get_event_count(
        self,
        room_id: str | None = None,
        event_type: str | None = None,
        start_date: datetime | None = None,
        end_date: datetime | None = None,
    ) -> int:
        """イベント数を取得"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            query = "SELECT COUNT(*) FROM events WHERE 1=1"
            params = []

            if room_id:
                query += " AND room_id = ?"
                params.append(room_id)

            if event_type:
                query += " AND event_type = ?"
                params.append(event_type)

            if start_date:
                query += " AND timestamp >= ?"
                params.append(start_date.isoformat())

            if end_date:
                query += " AND timestamp <= ?"
                params.append(end_date.isoformat())

            cursor.execute(query, params)
            return cursor.fetchone()[0]

    def acknowledge_event(
        self, event_id: int, acknowledged_by: str = "system"
    ) -> bool:
        """イベントを確認済みにする"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                UPDATE events
                SET acknowledged = TRUE,
                    acknowledged_at = CURRENT_TIMESTAMP,
                    acknowledged_by = ?
                WHERE id = ?
            """,
                (acknowledged_by, event_id),
            )
            conn.commit()
            return cursor.rowcount > 0

    def get_statistics(
        self,
        start_date: datetime | None = None,
        end_date: datetime | None = None,
    ) -> dict:
        """統計情報を取得"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            # 基本統計
            query = "SELECT COUNT(*) FROM events WHERE 1=1"
            params = []

            if start_date:
                query += " AND timestamp >= ?"
                params.append(start_date.isoformat())

            if end_date:
                query += " AND timestamp <= ?"
                params.append(end_date.isoformat())

            cursor.execute(query, params)
            total_events = cursor.fetchone()[0]

            # イベントタイプ別の統計
            query = """
                SELECT event_type, COUNT(*) as count
                FROM events
                WHERE 1=1
            """
            params = []

            if start_date:
                query += " AND timestamp >= ?"
                params.append(start_date.isoformat())

            if end_date:
                query += " AND timestamp <= ?"
                params.append(end_date.isoformat())

            query += " GROUP BY event_type"
            cursor.execute(query, params)
            event_type_stats = {row[0]: row[1] for row in cursor.fetchall()}

            # 部屋別の統計
            query = """
                SELECT room_id, COUNT(*) as count
                FROM events
                WHERE 1=1
            """
            params = []

            if start_date:
                query += " AND timestamp >= ?"
                params.append(start_date.isoformat())

            if end_date:
                query += " AND timestamp <= ?"
                params.append(end_date.isoformat())

            query += " GROUP BY room_id"
            cursor.execute(query, params)
            room_stats = {row[0]: row[1] for row in cursor.fetchall()}

            return {
                "total_events": total_events,
                "event_type_stats": event_type_stats,
                "room_stats": room_stats,
            }

    def export_events_csv(
        self,
        start_date: datetime | None = None,
        end_date: datetime | None = None,
    ) -> str:
        """イベントをCSV形式でエクスポート"""
        import csv
        import io

        events = self.get_events(
            limit=10000,
            start_date=start_date,
            end_date=end_date,
        )

        output = io.StringIO()
        writer = csv.DictWriter(
            output,
            fieldnames=[
                "id",
                "event_type",
                "room_id",
                "timestamp",
                "confidence",
                "details",
                "acknowledged",
                "acknowledged_at",
                "acknowledged_by",
            ],
        )
        writer.writeheader()
        writer.writerows(events)

        return output.getvalue()


# シングルトンインスタンス
db = Database()

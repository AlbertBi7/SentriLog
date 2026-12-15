from app.api.schemas import AlertCreate, AlertResponse
from app.db.database import database_connection


def list_alerts(limit: int = 100) -> list[AlertResponse]:
    bounded_limit = min(max(limit, 1), 500)
    with database_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, source, severity, masked_origin, message, risk_score, status, created_at
            FROM alerts
            ORDER BY created_at DESC, id DESC
            LIMIT ?
            """,
            (bounded_limit,),
        ).fetchall()
    return [AlertResponse.model_validate(dict(row)) for row in rows]


def create_alert(alert: AlertCreate) -> AlertResponse:
    with database_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO alerts (source, severity, masked_origin, message, risk_score)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                alert.source,
                alert.severity,
                alert.masked_origin,
                alert.message,
                alert.risk_score,
            ),
        )
        row = connection.execute(
            """
            SELECT id, source, severity, masked_origin, message, risk_score, status, created_at
            FROM alerts WHERE id = ?
            """,
            (cursor.lastrowid,),
        ).fetchone()
    if row is None:
        raise RuntimeError("Inserted alert could not be read back from SQLite.")
    return AlertResponse.model_validate(dict(row))

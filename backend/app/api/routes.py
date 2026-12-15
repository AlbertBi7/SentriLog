from fastapi import APIRouter

from app.api.schemas import AlertCreate, AlertResponse, HealthResponse
from app.db.database import get_journal_mode
from app.repositories.alerts import create_alert, list_alerts

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", database="sqlite", journal_mode=get_journal_mode())


@router.get("/alerts", response_model=list[AlertResponse])
def get_alerts(limit: int = 100) -> list[AlertResponse]:
    return list_alerts(limit=limit)


@router.post("/alerts", response_model=AlertResponse, status_code=201)
def post_alert(alert: AlertCreate) -> AlertResponse:
    return create_alert(alert)

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

Severity = Literal["Critical", "High", "Medium", "Low"]


class HealthResponse(BaseModel):
    status: Literal["ok"]
    database: Literal["sqlite"]
    journal_mode: str


class AlertCreate(BaseModel):
    source: str = Field(min_length=1, max_length=120)
    severity: Severity
    masked_origin: str = Field(min_length=1, max_length=120)
    message: str = Field(min_length=1, max_length=4000)
    risk_score: float = Field(ge=0, le=1)


class AlertResponse(AlertCreate):
    id: int
    created_at: datetime
    status: str

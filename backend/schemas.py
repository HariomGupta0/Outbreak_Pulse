from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ReportBase(BaseModel):
    source: str
    original_text: str
    latitude: float
    longitude: float

class ReportCreate(ReportBase):
    pass

class Report(ReportBase):
    id: int
    detected_symptoms: str
    severity: int
    timestamp: datetime

    class Config:
        orm_mode = True

class ClusterBase(BaseModel):
    latitude: float
    longitude: float
    radius_km: float
    severity_score: float
    report_count: int
    top_symptoms: str

class Cluster(ClusterBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

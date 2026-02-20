from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
import datetime

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, index=True) # e.g. "twitter", "reddit"
    original_text = Column(String)
    detected_symptoms = Column(String) # comma-separated
    severity = Column(Integer) # 1-5
    latitude = Column(Float)
    longitude = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class Cluster(Base):
    __tablename__ = "clusters"

    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    radius_km = Column(Float)
    severity_score = Column(Float)
    report_count = Column(Integer)
    top_symptoms = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

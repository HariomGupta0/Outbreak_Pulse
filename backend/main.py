from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import asyncio
import json

import models
import schemas
from database import engine, get_db
from nlp_processor import analyze_text
import math

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Disease Outbreak Prediction API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/reports/", response_model=schemas.Report)
async def create_report(report: schemas.ReportCreate, db: Session = Depends(get_db)):
    """
    Ingest a new social media report. Analyze it for symptoms.
    """
    analysis = analyze_text(report.original_text)
    detected = ",".join(analysis["symptoms"])
    
    db_report = models.Report(
        source=report.source,
        original_text=report.original_text,
        detected_symptoms=detected,
        severity=analysis["severity"],
        latitude=report.latitude,
        longitude=report.longitude
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    
    # Trigger clustering check
    update_clusters(db)
    
    # Broadcast to all websocket clients that an update occurred
    # Create an asyncio task so it doesn't block the sync DB operations
    loop = asyncio.get_event_loop()
    loop.create_task(manager.broadcast(json.dumps({"type": "NEW_REPORT", "id": db_report.id})))
    
    return db_report

@app.get("/reports/", response_model=List[schemas.Report])
def read_reports(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    reports = db.query(models.Report).filter(models.Report.severity > 0).order_by(models.Report.timestamp.desc()).offset(skip).limit(limit).all()
    return reports

@app.get("/clusters/", response_model=List[schemas.Cluster])
def read_clusters(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    clusters = db.query(models.Cluster).offset(skip).limit(limit).all()
    return clusters

@app.get("/stats/")
def get_stats(db: Session = Depends(get_db)):
    report_count = db.query(models.Report).filter(models.Report.severity > 0).count()
    cluster_count = db.query(models.Cluster).count()
    return {"total_reports": report_count, "active_clusters": cluster_count}

def update_clusters(db: Session):
    RADIUS_DEG = 0.5 # ~50km
    
    db.query(models.Cluster).delete()
    db.commit()
    
    reports = db.query(models.Report).filter(models.Report.severity > 0).all()
    clusters = []
    
    for report in reports:
        added_to_cluster = False
        for cluster in clusters:
            dist = math.sqrt((report.latitude - cluster["lat"])**2 + (report.longitude - cluster["lng"])**2)
            if dist < RADIUS_DEG:
                cluster["count"] += 1
                cluster["severity"] += report.severity
                cluster["symptoms"].extend(report.detected_symptoms.split(","))
                added_to_cluster = True
                break
        
        if not added_to_cluster:
            clusters.append({
                "lat": report.latitude,
                "lng": report.longitude,
                "count": 1,
                "severity": report.severity,
                "symptoms": report.detected_symptoms.split(",") if report.detected_symptoms else []
            })
            
    for c in clusters:
        if c["count"] >= 3:
            valid_symptoms = [s for s in c["symptoms"] if s]
            top_symp = max(set(valid_symptoms), key=valid_symptoms.count) if valid_symptoms else ""
            
            # Phase 2: Feature 5 Alert Subsystem Detect
            avg_sev = c["severity"] / c["count"]
            if avg_sev >= 3.5 and c["count"] >= 5:
                # Fire Critical Alert Event via WebSockets
                alert_payload = json.dumps({
                    "type": "SYSTEM_ALERT",
                    "message": f"CRITICAL: Level {round(avg_sev, 1)} Outbreak of {top_symp} detected ({c['count']} cases).",
                    "lat": c["lat"],
                    "lng": c["lng"]
                })
                # Send alert event
                loop = asyncio.get_event_loop()
                loop.create_task(manager.broadcast(alert_payload))
            
            db_cluster = models.Cluster(
                latitude=c["lat"],
                longitude=c["lng"],
                radius_km=50.0,
                report_count=c["count"],
                severity_score=c["severity"] / c["count"],
                top_symptoms=top_symp
            )
            db.add(db_cluster)
    
    db.commit()

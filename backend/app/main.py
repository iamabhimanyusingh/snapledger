from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlmodel import Session

from app.core.database import get_session

app = FastAPI(title="SnapLedger API")


@app.get("/health")
def health_check(session: Session = Depends(get_session)):
    # Verifies both the API server and the Neon DB connection are alive
    session.exec(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}

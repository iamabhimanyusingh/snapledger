from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlmodel import Session

from app.core.database import get_session
from app.routers.expenses import router as expenses_router

app = FastAPI(title="SnapLedger API")

app.include_router(expenses_router, prefix="/api/v1")


@app.get("/health")
def health_check(session: Session = Depends(get_session)):
    session.exec(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}

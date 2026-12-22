from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlmodel import Session

from app.core.config import settings
from app.core.database import get_session
from app.routers.auth import router as auth_router
from app.routers.categories import router as categories_router
from app.routers.invoices import router as invoices_router
from app.routers.settings import router as settings_router
from app.routers.smart_parse import router as smart_parse_router
from app.routers.transactions import router as transactions_router

app = FastAPI(title="SnapLedger API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(transactions_router, prefix="/api/v1")
app.include_router(invoices_router, prefix="/api/v1")
app.include_router(categories_router, prefix="/api/v1")
app.include_router(settings_router, prefix="/api/v1")
app.include_router(smart_parse_router, prefix="/api/v1")


@app.get("/health")
def health_check(session: Session = Depends(get_session)):
    session.exec(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}

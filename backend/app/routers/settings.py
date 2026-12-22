import base64
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import func
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.settings import SettingsRead, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])

MAX_AVATAR_BYTES = 2 * 1024 * 1024  # 2 MB
ALLOWED_AVATAR_TYPES = {"image/png", "image/jpeg", "image/webp"}


def _get_current_month_spend(user_id, session: Session) -> Decimal:
    today = date.today()
    month_start = today.replace(day=1)
    stmt = select(func.coalesce(func.sum(Transaction.amount), 0)).where(
        Transaction.user_id == user_id,
        Transaction.type == TransactionType.EXPENSE,
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date <= today,
    )
    value = session.exec(stmt).one()
    return Decimal(str(value)).quantize(Decimal("0.01"))


def _to_settings_read(user: User, session: Session) -> SettingsRead:
    return SettingsRead(
        id=user.id,
        name=user.full_name,
        email=user.email,
        avatar_url=user.avatar_url,
        default_currency=user.default_currency,
        monthly_budget=user.monthly_budget,
        current_month_spend=_get_current_month_spend(user.id, session),
    )


@router.get("/", response_model=SettingsRead)
def get_settings(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    return _to_settings_read(current_user, session)


@router.patch("/", response_model=SettingsRead)
def update_settings(
    payload: SettingsUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    update_data = payload.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"] is not None:
        current_user.full_name = update_data["name"].strip()
    if "default_currency" in update_data and update_data["default_currency"] is not None:
        current_user.default_currency = update_data["default_currency"].strip().upper()
    if "monthly_budget" in update_data:
        current_user.monthly_budget = update_data["monthly_budget"]

    session.add(current_user)
    session.commit()
    session.refresh(current_user)

    return _to_settings_read(current_user, session)


@router.post("/avatar", response_model=SettingsRead, status_code=status.HTTP_200_OK)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if content_type not in ALLOWED_AVATAR_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Please upload a PNG, JPG, or WEBP image.",
        )

    content = await file.read(MAX_AVATAR_BYTES + 1)
    if len(content) > MAX_AVATAR_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Profile picture must be 2 MB or smaller.",
        )
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    encoded = base64.b64encode(content).decode("ascii")
    current_user.avatar_url = f"data:{content_type};base64,{encoded}"

    session.add(current_user)
    session.commit()
    session.refresh(current_user)

    return _to_settings_read(current_user, session)


@router.delete("/avatar", response_model=SettingsRead, status_code=status.HTTP_200_OK)
def delete_avatar(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    current_user.avatar_url = None
    session.add(current_user)
    session.commit()
    session.refresh(current_user)

    return _to_settings_read(current_user, session)

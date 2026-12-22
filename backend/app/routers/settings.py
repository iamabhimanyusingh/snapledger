from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.settings import SettingsRead, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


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


@router.get("/", response_model=SettingsRead)
def get_settings(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    return SettingsRead(
        id=current_user.id,
        name=current_user.full_name,
        email=current_user.email,
        default_currency=current_user.default_currency,
        monthly_budget=current_user.monthly_budget,
        current_month_spend=_get_current_month_spend(current_user.id, session),
    )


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

    return SettingsRead(
        id=current_user.id,
        name=current_user.full_name,
        email=current_user.email,
        default_currency=current_user.default_currency,
        monthly_budget=current_user.monthly_budget,
        current_month_spend=_get_current_month_spend(current_user.id, session),
    )

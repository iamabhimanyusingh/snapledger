from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.expense import ExpenseSource


class ExpenseBase(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    merchant: str = Field(min_length=1, max_length=150)
    category: str = Field(min_length=1, max_length=60)
    expense_date: date
    notes: str | None = Field(default=None, max_length=500)
    source: ExpenseSource = ExpenseSource.MANUAL
    is_verified: bool = True
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)


class ExpenseCreate(ExpenseBase):
    # Temporary until JWT/session auth is wired up
    user_id: UUID


class ExpenseUpdate(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    merchant: str | None = Field(default=None, min_length=1, max_length=150)
    category: str | None = Field(default=None, min_length=1, max_length=60)
    expense_date: date | None = None
    notes: str | None = Field(default=None, max_length=500)
    source: ExpenseSource | None = None
    is_verified: bool | None = None
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)


class ExpenseRead(ExpenseBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

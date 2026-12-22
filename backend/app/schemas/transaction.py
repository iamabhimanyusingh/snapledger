from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.transaction import TransactionSource, TransactionType


class TransactionBase(BaseModel):
    type: TransactionType = TransactionType.EXPENSE
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    merchant: str = Field(min_length=1, max_length=150)
    category: str = Field(min_length=1, max_length=60)
    transaction_date: date
    notes: str | None = Field(default=None, max_length=500)
    source: TransactionSource = TransactionSource.MANUAL
    is_verified: bool = True
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)


class TransactionCreate(TransactionBase):
    # Temporary until JWT/session auth is wired up
    user_id: UUID


class TransactionUpdate(BaseModel):
    type: TransactionType | None = None
    amount: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    merchant: str | None = Field(default=None, min_length=1, max_length=150)
    category: str | None = Field(default=None, min_length=1, max_length=60)
    transaction_date: date | None = None
    notes: str | None = Field(default=None, max_length=500)
    source: TransactionSource | None = None
    is_verified: bool | None = None
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)


class TransactionRead(TransactionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TransactionListResponse(BaseModel):
    items: list[TransactionRead]
    total: int

from datetime import UTC, date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class TransactionType(StrEnum):
    EXPENSE = "expense"
    INCOME = "income"


class TransactionSource(StrEnum):
    MANUAL = "manual"
    RECEIPT_AI = "receipt_ai"
    SMS_AI = "sms_ai"


class Transaction(SQLModel, table=True):
    __tablename__ = "transactions"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)

    type: TransactionType = Field(default=TransactionType.EXPENSE, index=True)
    amount: Decimal = Field(max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", max_length=3)
    merchant: str = Field(max_length=150)
    category: str = Field(index=True, max_length=60)
    transaction_date: date = Field(index=True)
    notes: str | None = Field(default=None, max_length=500)

    # HITL AI tracking fields
    source: TransactionSource = Field(default=TransactionSource.MANUAL, index=True)
    is_verified: bool = Field(default=True)
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)

    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

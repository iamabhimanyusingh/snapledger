from datetime import UTC, date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class ExpenseSource(StrEnum):
    MANUAL = "manual"
    RECEIPT_AI = "receipt_ai"
    SMS_AI = "sms_ai"


class Expense(SQLModel, table=True):
    __tablename__ = "expenses"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)

    amount: Decimal = Field(max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", max_length=3)
    merchant: str = Field(max_length=150)
    category: str = Field(index=True, max_length=60)
    expense_date: date = Field(index=True)
    notes: str | None = Field(default=None, max_length=500)

    # HITL AI tracking fields
    source: ExpenseSource = Field(default=ExpenseSource.MANUAL)
    is_verified: bool = Field(default=True)
    ai_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    receipt_url: str | None = Field(default=None, max_length=500)

    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

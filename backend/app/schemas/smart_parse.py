from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field

from app.models.transaction import TransactionSource, TransactionType


class SmartParseTextRequest(BaseModel):
    raw_text: str = Field(min_length=1, max_length=5000)


class SmartParseDraft(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    amount: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    type: TransactionType = TransactionType.EXPENSE
    category: str = Field(min_length=1, max_length=60)
    transaction_date: date
    notes: str | None = Field(default=None, max_length=500)
    source: TransactionSource = TransactionSource.SMS_AI
    ai_confidence: float = Field(ge=0.0, le=1.0)

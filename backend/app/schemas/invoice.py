import re
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.invoice import InvoiceStatus

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
INVOICE_NUMBER_PATTERN = re.compile(r"^INV-\d{4}-\d{4}$")


class InvoiceLineItem(BaseModel):
    description: str = Field(min_length=1, max_length=300)
    qty: float = Field(gt=0)
    rate: float = Field(ge=0)


class InvoiceBase(BaseModel):
    invoice_number: str = Field(min_length=1, max_length=50)
    client_name: str = Field(min_length=1, max_length=150)
    client_email: str | None = Field(default=None, max_length=255)
    client_address: str | None = Field(default=None, max_length=500)
    client_gstin: str | None = Field(default=None, max_length=32)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    tax_rate: Decimal = Field(default=Decimal("0.00"), ge=0, le=100, max_digits=5, decimal_places=2)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    status: InvoiceStatus = InvoiceStatus.DRAFT
    issue_date: date = Field(default_factory=date.today)
    due_date: date
    description: str | None = Field(default=None, max_length=1000)
    line_items: list[InvoiceLineItem] | None = None


class InvoiceCreate(InvoiceBase):
    @field_validator("invoice_number")
    @classmethod
    def validate_invoice_number(cls, value: str) -> str:
        normalized = value.strip().upper()
        if not INVOICE_NUMBER_PATTERN.match(normalized):
            raise ValueError("Invoice number must follow the format INV-YYYY-0001.")
        return normalized


class InvoiceUpdate(BaseModel):
    invoice_number: str | None = Field(default=None, min_length=1, max_length=50)
    client_name: str | None = Field(default=None, min_length=1, max_length=150)
    client_email: str | None = Field(default=None, max_length=255)
    client_address: str | None = Field(default=None, max_length=500)
    client_gstin: str | None = Field(default=None, max_length=32)
    amount: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    tax_rate: Decimal | None = Field(default=None, ge=0, le=100, max_digits=5, decimal_places=2)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    status: InvoiceStatus | None = None
    issue_date: date | None = None
    due_date: date | None = None
    description: str | None = Field(default=None, max_length=1000)
    line_items: list[InvoiceLineItem] | None = None

    @field_validator("invoice_number")
    @classmethod
    def validate_invoice_number(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip().upper()
        if not INVOICE_NUMBER_PATTERN.match(normalized):
            raise ValueError("Invoice number must follow the format INV-YYYY-0001.")
        return normalized


class InvoiceRead(InvoiceBase):
    id: UUID
    user_id: UUID
    sent_at: datetime | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InvoiceListResponse(BaseModel):
    items: list[InvoiceRead]
    total: int


class InvoiceSendRequest(BaseModel):
    to_email: str | None = Field(default=None, max_length=255)
    message: str | None = Field(default=None, max_length=1000)

    @field_validator("to_email")
    @classmethod
    def validate_email(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip()
        if not normalized:
            return None
        if not EMAIL_PATTERN.match(normalized):
            raise ValueError("Please enter a valid email address.")
        return normalized


class InvoiceSendResponse(BaseModel):
    message: str
    invoice: InvoiceRead

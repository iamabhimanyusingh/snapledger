from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.invoice import InvoiceStatus


class InvoiceBase(BaseModel):
    invoice_number: str = Field(min_length=1, max_length=50)
    client_name: str = Field(min_length=1, max_length=150)
    client_email: str | None = Field(default=None, max_length=255)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    status: InvoiceStatus = InvoiceStatus.DRAFT
    issue_date: date = Field(default_factory=date.today)
    due_date: date
    description: str | None = Field(default=None, max_length=1000)


class InvoiceCreate(InvoiceBase):
    # Temporary until JWT/session auth is wired up
    user_id: UUID


class InvoiceUpdate(BaseModel):
    invoice_number: str | None = Field(default=None, min_length=1, max_length=50)
    client_name: str | None = Field(default=None, min_length=1, max_length=150)
    client_email: str | None = Field(default=None, max_length=255)
    amount: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    status: InvoiceStatus | None = None
    issue_date: date | None = None
    due_date: date | None = None
    description: str | None = Field(default=None, max_length=1000)


class InvoiceRead(InvoiceBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InvoiceListResponse(BaseModel):
    items: list[InvoiceRead]
    total: int

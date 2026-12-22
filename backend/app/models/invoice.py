from datetime import UTC, date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class InvoiceStatus(StrEnum):
    DRAFT = "draft"
    SENT = "sent"
    PAID = "paid"
    OVERDUE = "overdue"


class Invoice(SQLModel, table=True):
    __tablename__ = "invoices"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)

    invoice_number: str = Field(unique=True, index=True, max_length=50)
    client_name: str = Field(max_length=150)
    client_email: str | None = Field(default=None, max_length=255)
    amount: Decimal = Field(max_digits=12, decimal_places=2)
    currency: str = Field(default="INR", max_length=3)
    status: InvoiceStatus = Field(default=InvoiceStatus.DRAFT, index=True)
    issue_date: date = Field(default_factory=date.today)
    due_date: date = Field(index=True)
    description: str | None = Field(default=None, max_length=1000)

    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class SettingsRead(BaseModel):
    id: UUID
    name: str
    email: str
    avatar_url: str | None = None
    default_currency: str
    monthly_budget: Decimal | None = None
    current_month_spend: Decimal = Decimal("0.00")


class SettingsUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    default_currency: str | None = Field(default=None, min_length=3, max_length=3)
    monthly_budget: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2,
    )

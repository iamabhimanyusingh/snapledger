from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import Column, Text
from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True, max_length=255)
    full_name: str = Field(max_length=120)
    hashed_password: str
    avatar_url: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    is_verified: bool = Field(default=False)
    default_currency: str = Field(default="INR", max_length=3)
    monthly_budget: Decimal | None = Field(default=None, max_digits=12, decimal_places=2)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

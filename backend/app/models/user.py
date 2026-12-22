from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True, max_length=255)
    full_name: str = Field(max_length=120)
    hashed_password: str
    default_currency: str = Field(default="INR", max_length=3)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

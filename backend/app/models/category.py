from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel

from app.models.transaction import TransactionType


class Category(SQLModel, table=True):
    __tablename__ = "categories"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)

    name: str = Field(max_length=60)
    type: TransactionType = Field(default=TransactionType.EXPENSE, index=True)
    color: str = Field(default="#4F46E5", max_length=20)

    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

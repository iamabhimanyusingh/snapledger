from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.transaction import TransactionType


class CategoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    type: TransactionType = TransactionType.EXPENSE
    color: str = Field(default="#4F46E5", min_length=4, max_length=20)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=60)
    type: TransactionType | None = None
    color: str | None = Field(default=None, min_length=4, max_length=20)


class CategoryRead(CategoryBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CategoryListResponse(BaseModel):
    items: list[CategoryRead]
    total: int

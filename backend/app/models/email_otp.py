from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class EmailOTP(SQLModel, table=True):
    __tablename__ = "email_otps"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    email: str = Field(index=True, max_length=255)
    otp_hash: str = Field(max_length=64)
    expires_at: datetime
    attempts: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

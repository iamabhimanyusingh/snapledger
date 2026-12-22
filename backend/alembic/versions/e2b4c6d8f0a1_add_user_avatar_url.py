"""add avatar_url column to users

Revision ID: e2b4c6d8f0a1
Revises: d9a3f7e1c2b5
Create Date: 2026-12-23 04:32:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
import sqlmodel  # noqa: F401

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "e2b4c6d8f0a1"
down_revision: str | Sequence[str] | None = "d9a3f7e1c2b5"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add nullable avatar_url column to users."""
    op.add_column(
        "users",
        sa.Column("avatar_url", sa.Text(), nullable=True),
    )


def downgrade() -> None:
    """Remove avatar_url column from users."""
    op.drop_column("users", "avatar_url")

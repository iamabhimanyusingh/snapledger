"""add sent_at column to invoices

Revision ID: a1c3e5f7b9d2
Revises: f3a5c7d9e1b2
Create Date: 2026-12-28 05:35:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
import sqlmodel  # noqa: F401

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a1c3e5f7b9d2"
down_revision: str | Sequence[str] | None = "f3a5c7d9e1b2"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add nullable sent_at column to invoices."""
    op.add_column(
        "invoices",
        sa.Column("sent_at", sa.DateTime(), nullable=True),
    )


def downgrade() -> None:
    """Remove sent_at column from invoices."""
    op.drop_column("invoices", "sent_at")

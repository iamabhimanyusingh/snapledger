"""add categories table and user monthly_budget

Revision ID: c7f1e9b2a4d8
Revises: a4b8c2d1e5f7
Create Date: 2026-12-22 22:50:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
import sqlmodel  # noqa: F401
from sqlalchemy.dialects import postgresql

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c7f1e9b2a4d8"
down_revision: str | Sequence[str] | None = "a4b8c2d1e5f7"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add monthly_budget column to users and create categories table."""
    op.add_column(
        "users",
        sa.Column("monthly_budget", sa.Numeric(precision=12, scale=2), nullable=True),
    )

    transaction_type_enum = postgresql.ENUM(
        "EXPENSE",
        "INCOME",
        name="transactiontype",
        create_type=False,
    )

    op.create_table(
        "categories",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=60), nullable=False),
        sa.Column("type", transaction_type_enum, nullable=False),
        sa.Column("color", sqlmodel.sql.sqltypes.AutoString(length=20), nullable=False),
        sa.Column("created_at", sqlmodel.sql.sqltypes.UTCDateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_categories_user_id"), "categories", ["user_id"], unique=False)
    op.create_index(op.f("ix_categories_type"), "categories", ["type"], unique=False)


def downgrade() -> None:
    """Drop categories table and monthly_budget column."""
    op.drop_index(op.f("ix_categories_type"), table_name="categories")
    op.drop_index(op.f("ix_categories_user_id"), table_name="categories")
    op.drop_table("categories")
    op.drop_column("users", "monthly_budget")

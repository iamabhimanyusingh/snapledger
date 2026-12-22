"""add invoice client details tax_rate and line_items

Revision ID: d9a3f7e1c2b5
Revises: c7f1e9b2a4d8
Create Date: 2026-12-22 23:15:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
import sqlmodel  # noqa: F401

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "d9a3f7e1c2b5"
down_revision: str | Sequence[str] | None = "c7f1e9b2a4d8"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Add client_address, client_gstin, tax_rate, and line_items columns to invoices."""
    op.add_column(
        "invoices",
        sa.Column("client_address", sqlmodel.sql.sqltypes.AutoString(length=500), nullable=True),
    )
    op.add_column(
        "invoices",
        sa.Column("client_gstin", sqlmodel.sql.sqltypes.AutoString(length=32), nullable=True),
    )
    op.add_column(
        "invoices",
        sa.Column(
            "tax_rate",
            sa.Numeric(precision=5, scale=2),
            nullable=False,
            server_default="0.00",
        ),
    )
    op.alter_column("invoices", "tax_rate", server_default=None)
    op.add_column(
        "invoices",
        sa.Column("line_items", sa.JSON(), nullable=True),
    )


def downgrade() -> None:
    """Remove detail preview columns from invoices."""
    op.drop_column("invoices", "line_items")
    op.drop_column("invoices", "tax_rate")
    op.drop_column("invoices", "client_gstin")
    op.drop_column("invoices", "client_address")

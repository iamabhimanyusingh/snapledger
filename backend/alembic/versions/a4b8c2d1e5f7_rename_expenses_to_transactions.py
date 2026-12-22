"""rename expenses to transactions and add type

Revision ID: a4b8c2d1e5f7
Revises: 93a98294c09d
Create Date: 2026-12-22 15:15:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
import sqlmodel  # noqa: F401

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a4b8c2d1e5f7"
down_revision: str | Sequence[str] | None = "93a98294c09d"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

transaction_type_enum = sa.Enum("EXPENSE", "INCOME", name="transactiontype")
transaction_source_enum = sa.Enum("MANUAL", "RECEIPT_AI", "SMS_AI", name="transactionsource")
expense_source_enum = sa.Enum("MANUAL", "RECEIPT_AI", "SMS_AI", name="expensesource")


def upgrade() -> None:
    """Upgrade schema from expenses to transactions."""
    bind = op.get_bind()
    transaction_type_enum.create(bind, checkfirst=True)
    transaction_source_enum.create(bind, checkfirst=True)

    op.drop_index(op.f("ix_expenses_category"), table_name="expenses")
    op.drop_index(op.f("ix_expenses_expense_date"), table_name="expenses")
    op.drop_index(op.f("ix_expenses_user_id"), table_name="expenses")

    op.rename_table("expenses", "transactions")
    op.alter_column("transactions", "expense_date", new_column_name="transaction_date")

    op.add_column(
        "transactions",
        sa.Column(
            "type",
            transaction_type_enum,
            nullable=False,
            server_default="EXPENSE",
        ),
    )
    op.alter_column("transactions", "type", server_default=None)

    op.alter_column(
        "transactions",
        "source",
        type_=transaction_source_enum,
        existing_type=expense_source_enum,
        existing_nullable=False,
        postgresql_using="source::text::transactionsource",
    )
    expense_source_enum.drop(bind, checkfirst=True)

    op.create_index(op.f("ix_transactions_user_id"), "transactions", ["user_id"], unique=False)
    op.create_index(op.f("ix_transactions_type"), "transactions", ["type"], unique=False)
    op.create_index(op.f("ix_transactions_category"), "transactions", ["category"], unique=False)
    op.create_index(
        op.f("ix_transactions_transaction_date"),
        "transactions",
        ["transaction_date"],
        unique=False,
    )
    op.create_index(op.f("ix_transactions_source"), "transactions", ["source"], unique=False)


def downgrade() -> None:
    """Downgrade schema from transactions back to expenses."""
    bind = op.get_bind()
    expense_source_enum.create(bind, checkfirst=True)

    op.drop_index(op.f("ix_transactions_source"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_transaction_date"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_category"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_type"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_user_id"), table_name="transactions")

    op.alter_column(
        "transactions",
        "source",
        type_=expense_source_enum,
        existing_type=transaction_source_enum,
        existing_nullable=False,
        postgresql_using="source::text::expensesource",
    )
    op.drop_column("transactions", "type")

    op.alter_column("transactions", "transaction_date", new_column_name="expense_date")
    op.rename_table("transactions", "expenses")

    transaction_source_enum.drop(bind, checkfirst=True)
    transaction_type_enum.drop(bind, checkfirst=True)

    op.create_index(op.f("ix_expenses_user_id"), "expenses", ["user_id"], unique=False)
    op.create_index(op.f("ix_expenses_expense_date"), "expenses", ["expense_date"], unique=False)
    op.create_index(op.f("ix_expenses_category"), "expenses", ["category"], unique=False)

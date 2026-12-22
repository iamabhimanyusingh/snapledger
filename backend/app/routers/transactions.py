from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlmodel import Session, select

from app.core.database import get_session
from app.models.transaction import Transaction, TransactionSource, TransactionType
from app.schemas.transaction import (
    TransactionCreate,
    TransactionListResponse,
    TransactionRead,
    TransactionUpdate,
)

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("/", response_model=TransactionRead, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    session: Session = Depends(get_session),
):
    transaction = Transaction.model_validate(payload)
    session.add(transaction)
    session.commit()
    session.refresh(transaction)
    return transaction


@router.get("/", response_model=TransactionListResponse)
def list_transactions(
    user_id: UUID | None = None,
    search: str | None = None,
    category: str | None = None,
    transaction_type: TransactionType | None = Query(default=None, alias="type"),
    source: TransactionSource | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    limit: int = Query(default=8, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
):
    filters = []
    if user_id is not None:
        filters.append(Transaction.user_id == user_id)
    if search:
        term = f"%{search.strip()}%"
        if term != "%%":
            filters.append(Transaction.merchant.ilike(term))
    if category:
        filters.append(Transaction.category == category)
    if transaction_type is not None:
        filters.append(Transaction.type == transaction_type)
    if source is not None:
        filters.append(Transaction.source == source)
    if date_from is not None:
        filters.append(Transaction.transaction_date >= date_from)
    if date_to is not None:
        filters.append(Transaction.transaction_date <= date_to)

    count_stmt = select(func.count()).select_from(Transaction)
    if filters:
        count_stmt = count_stmt.where(*filters)
    total = session.exec(count_stmt).one()

    items_stmt = select(Transaction).order_by(
        Transaction.transaction_date.desc(),
        Transaction.created_at.desc(),
    )
    if filters:
        items_stmt = items_stmt.where(*filters)
    items_stmt = items_stmt.offset(offset).limit(limit)
    items = session.exec(items_stmt).all()

    return TransactionListResponse(items=items, total=total)


@router.get("/{transaction_id}", response_model=TransactionRead)
def get_transaction(
    transaction_id: UUID,
    session: Session = Depends(get_session),
):
    transaction = session.get(Transaction, transaction_id)
    if not transaction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    return transaction


@router.patch("/{transaction_id}", response_model=TransactionRead)
def update_transaction(
    transaction_id: UUID,
    payload: TransactionUpdate,
    session: Session = Depends(get_session),
):
    transaction = session.get(Transaction, transaction_id)
    if not transaction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(transaction, key, value)

    session.add(transaction)
    session.commit()
    session.refresh(transaction)
    return transaction


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: UUID,
    session: Session = Depends(get_session),
):
    transaction = session.get(Transaction, transaction_id)
    if not transaction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    session.delete(transaction)
    session.commit()
    return None

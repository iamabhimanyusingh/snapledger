from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.invoice import Invoice, InvoiceStatus
from app.models.user import User
from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceListResponse,
    InvoiceRead,
    InvoiceUpdate,
)

router = APIRouter(prefix="/invoices", tags=["invoices"])


@router.post("/", response_model=InvoiceRead, status_code=status.HTTP_201_CREATED)
def create_invoice(
    payload: InvoiceCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    invoice = Invoice(**payload.model_dump(), user_id=current_user.id)
    session.add(invoice)
    try:
        session.commit()
    except IntegrityError as exc:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Invoice number already exists",
        ) from exc
    session.refresh(invoice)
    return invoice


@router.get("/", response_model=InvoiceListResponse)
def list_invoices(
    invoice_status: InvoiceStatus | None = Query(default=None, alias="status"),
    search: str | None = None,
    limit: int = Query(default=10, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    filters = [Invoice.user_id == current_user.id]
    if invoice_status is not None:
        filters.append(Invoice.status == invoice_status)
    if search:
        term = f"%{search.strip()}%"
        if term != "%%":
            filters.append(
                or_(
                    Invoice.client_name.ilike(term),
                    Invoice.invoice_number.ilike(term),
                )
            )

    count_stmt = select(func.count()).select_from(Invoice).where(*filters)
    total = session.exec(count_stmt).one()

    items_stmt = (
        select(Invoice)
        .where(*filters)
        .order_by(Invoice.due_date.desc(), Invoice.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    items = session.exec(items_stmt).all()

    return InvoiceListResponse(items=items, total=total)


@router.get("/{invoice_id}", response_model=InvoiceRead)
def get_invoice(
    invoice_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    invoice = session.get(Invoice, invoice_id)
    if not invoice or invoice.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice not found")
    return invoice


@router.patch("/{invoice_id}", response_model=InvoiceRead)
def update_invoice(
    invoice_id: UUID,
    payload: InvoiceUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    invoice = session.get(Invoice, invoice_id)
    if not invoice or invoice.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice not found")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(invoice, key, value)

    session.add(invoice)
    try:
        session.commit()
    except IntegrityError as exc:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Invoice number already exists",
        ) from exc
    session.refresh(invoice)
    return invoice


@router.delete("/{invoice_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_invoice(
    invoice_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    invoice = session.get(Invoice, invoice_id)
    if not invoice or invoice.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice not found")

    session.delete(invoice)
    session.commit()
    return None

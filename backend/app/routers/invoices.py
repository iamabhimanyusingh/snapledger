import re
from datetime import UTC, date, datetime
from uuid import UUID

import httpx
from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.core.config import settings
from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.invoice import Invoice, InvoiceStatus
from app.models.user import User
from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceListResponse,
    InvoiceRead,
    InvoiceSendRequest,
    InvoiceSendResponse,
    InvoiceUpdate,
)
from app.services.email import send_invoice_email
from app.services.invoice_pdf import generate_invoice_pdf

router = APIRouter(prefix="/invoices", tags=["invoices"])
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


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


CURRENCY_SYMBOLS: dict[str, str] = {
    "INR": "₹",
    "USD": "$",
    "EUR": "€",
}


def _format_invoice_amount(amount, currency: str) -> str:
    symbol = CURRENCY_SYMBOLS.get(currency.upper(), f"{currency.upper()} ")
    return f"{symbol}{amount:,.2f}"


def _format_due_date(value: date) -> str:
    return f"{value.strftime('%B')} {value.day}, {value.year}"


@router.post(
    "/{invoice_id}/send",
    response_model=InvoiceSendResponse,
    status_code=status.HTTP_200_OK,
)
def send_invoice(
    invoice_id: UUID,
    payload: InvoiceSendRequest = Body(default_factory=InvoiceSendRequest),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    invoice = session.get(Invoice, invoice_id)
    if not invoice or invoice.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice not found")

    target_email = (payload.to_email or invoice.client_email or "").strip()
    if not target_email or not EMAIL_PATTERN.match(target_email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A valid client email address is required to send this invoice.",
        )

    frontend_base = settings.FRONTEND_URL.rstrip("/")
    invoice_url = f"{frontend_base}/invoices"
    amount_display = _format_invoice_amount(invoice.amount, invoice.currency)
    due_date_display = _format_due_date(invoice.due_date)

    pdf_bytes = generate_invoice_pdf(
        invoice,
        sender_name=current_user.full_name,
        sender_email=current_user.email,
    )

    try:
        send_invoice_email(
            to_email=target_email,
            client_name=invoice.client_name,
            sender_name=current_user.full_name,
            sender_email=current_user.email,
            invoice_number=invoice.invoice_number,
            amount_display=amount_display,
            due_date=due_date_display,
            invoice_url=invoice_url,
            line_items=invoice.line_items,
            message=payload.message,
            pdf_bytes=pdf_bytes,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to send invoice email via email provider.",
        ) from exc

    invoice.sent_at = datetime.now(UTC)
    if invoice.status == InvoiceStatus.DRAFT:
        invoice.status = InvoiceStatus.SENT

    session.add(invoice)
    session.commit()
    session.refresh(invoice)

    return InvoiceSendResponse(
        message=f"Invoice {invoice.invoice_number} sent to {target_email}.",
        invoice=invoice,
    )

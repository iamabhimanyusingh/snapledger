from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.category import Category
from app.models.transaction import TransactionSource
from app.models.user import User
from app.schemas.smart_parse import SmartParseDraft, SmartParseTextRequest
from app.services.smart_parse import parse_receipt, parse_text

router = APIRouter(prefix="/smart-parse", tags=["smart-parse"])

MAX_RECEIPT_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_EXACT_CONTENT_TYPES = {"application/pdf", "text/plain"}


def _is_allowed_content_type(content_type: str | None) -> bool:
    if not content_type:
        return False
    normalized = content_type.split(";")[0].strip().lower()
    return normalized.startswith("image/") or normalized in ALLOWED_EXACT_CONTENT_TYPES


def _get_user_category_names(user: User, session: Session) -> list[str] | None:
    stmt = (
        select(Category.name).where(Category.user_id == user.id).order_by(Category.created_at.asc())
    )
    names = list(session.exec(stmt).all())
    if not names:
        return None
    if "Other" not in names:
        names.append("Other")
    return names


@router.post("/text", response_model=SmartParseDraft, status_code=status.HTTP_200_OK)
def smart_parse_text(
    payload: SmartParseTextRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    categories = _get_user_category_names(current_user, session)
    return parse_text(
        payload.raw_text,
        source=TransactionSource.SMS_AI,
        allowed_categories=categories,
    )


@router.post("/receipt", response_model=SmartParseDraft, status_code=status.HTTP_200_OK)
async def smart_parse_receipt(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    if not _is_allowed_content_type(file.content_type):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file type. Upload an image, PDF, or plain text receipt.",
        )

    content = await file.read(MAX_RECEIPT_BYTES + 1)
    if len(content) > MAX_RECEIPT_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Receipt file exceeds the 10 MB limit.",
        )
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    categories = _get_user_category_names(current_user, session)
    return parse_receipt(
        filename=file.filename or "receipt",
        content_type=(file.content_type or "").split(";")[0].strip().lower(),
        content=content,
        allowed_categories=categories,
    )

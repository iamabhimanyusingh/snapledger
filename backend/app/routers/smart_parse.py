from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.core.deps import get_current_user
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


@router.post("/text", response_model=SmartParseDraft, status_code=status.HTTP_200_OK)
def smart_parse_text(
    payload: SmartParseTextRequest,
    _current_user: User = Depends(get_current_user),
):
    return parse_text(payload.raw_text, source=TransactionSource.SMS_AI)


@router.post("/receipt", response_model=SmartParseDraft, status_code=status.HTTP_200_OK)
async def smart_parse_receipt(
    file: UploadFile = File(...),
    _current_user: User = Depends(get_current_user),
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

    return parse_receipt(
        filename=file.filename or "receipt",
        content_type=(file.content_type or "").split(";")[0].strip().lower(),
        content=content,
    )

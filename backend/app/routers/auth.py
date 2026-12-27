from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.models.email_otp import EmailOTP
from app.models.user import User
from app.schemas.auth import (
    MessageResponse,
    RegisterResponse,
    ResendOTPRequest,
    TokenResponse,
    UserLogin,
    UserRead,
    UserRegister,
    VerifyOTPRequest,
)
from app.services.email import (
    OTP_EXPIRY_MINUTES,
    OTP_MAX_ATTEMPTS,
    OTP_RESEND_COOLDOWN_SECONDS,
    generate_otp,
    hash_otp,
    send_otp_email,
    verify_otp_hash,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _ensure_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _to_user_read(user: User) -> UserRead:
    return UserRead(
        id=user.id,
        name=user.full_name,
        email=user.email,
        avatar_url=user.avatar_url,
        is_verified=user.is_verified,
        created_at=user.created_at,
    )


def _issue_and_send_otp(user: User, session: Session) -> None:
    existing_otps = session.exec(select(EmailOTP).where(EmailOTP.user_id == user.id)).all()
    for otp_row in existing_otps:
        session.delete(otp_row)

    otp_code = generate_otp()
    now = datetime.now(UTC)
    otp_record = EmailOTP(
        user_id=user.id,
        email=user.email,
        otp_hash=hash_otp(otp_code),
        expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
        attempts=0,
        created_at=now,
    )
    session.add(otp_record)
    session.commit()

    send_otp_email(to_email=user.email, to_name=user.full_name, otp_code=otp_code)


@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, session: Session = Depends(get_session)):
    normalized_email = payload.email.strip().lower()
    existing = session.exec(select(User).where(User.email == normalized_email)).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = User(
        full_name=payload.name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        is_verified=False,
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    _issue_and_send_otp(user, session)

    return RegisterResponse(
        message="Verification code sent to your email.",
        email=user.email,
        requires_verification=True,
    )


@router.post("/verify-otp", response_model=TokenResponse, status_code=status.HTTP_200_OK)
def verify_otp(payload: VerifyOTPRequest, session: Session = Depends(get_session)):
    normalized_email = payload.email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code or email.",
        )

    otp_record = session.exec(
        select(EmailOTP).where(EmailOTP.user_id == user.id).order_by(EmailOTP.created_at.desc())
    ).first()
    if otp_record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No verification code found. Please request a new code.",
        )

    now = datetime.now(UTC)
    if _ensure_utc(otp_record.expires_at) < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Please request a new code.",
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed attempts. Please request a new code.",
        )

    if not verify_otp_hash(payload.code, otp_record.otp_hash):
        otp_record.attempts += 1
        session.add(otp_record)
        session.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code.",
        )

    user.is_verified = True
    session.add(user)

    all_otps = session.exec(select(EmailOTP).where(EmailOTP.user_id == user.id)).all()
    for otp_row in all_otps:
        session.delete(otp_row)

    session.commit()
    session.refresh(user)

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=_to_user_read(user))


@router.post("/resend-otp", response_model=MessageResponse, status_code=status.HTTP_200_OK)
def resend_otp(payload: ResendOTPRequest, session: Session = Depends(get_session)):
    normalized_email = payload.email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found for this email.",
        )

    latest_otp = session.exec(
        select(EmailOTP).where(EmailOTP.user_id == user.id).order_by(EmailOTP.created_at.desc())
    ).first()
    if latest_otp is not None:
        elapsed = (datetime.now(UTC) - _ensure_utc(latest_otp.created_at)).total_seconds()
        if elapsed < OTP_RESEND_COOLDOWN_SECONDS:
            remaining = max(1, int(OTP_RESEND_COOLDOWN_SECONDS - elapsed))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {remaining}s before requesting a new code.",
            )

    _issue_and_send_otp(user, session)
    return MessageResponse(message="A new verification code has been sent to your email.")


@router.post("/login", response_model=RegisterResponse, status_code=status.HTTP_200_OK)
def login(payload: UserLogin, session: Session = Depends(get_session)):
    normalized_email = payload.email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    _issue_and_send_otp(user, session)
    return RegisterResponse(
        message="Verification code sent to your email.",
        email=user.email,
        requires_verification=True,
    )


@router.get("/me", response_model=UserRead, status_code=status.HTTP_200_OK)
def read_me(current_user: User = Depends(get_current_user)):
    return _to_user_read(current_user)

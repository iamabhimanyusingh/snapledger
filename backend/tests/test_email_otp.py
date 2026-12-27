from datetime import UTC, datetime, timedelta
from unittest.mock import MagicMock

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.core.config import settings
from app.models.email_otp import EmailOTP
from app.models.user import User
from app.services.email import hash_otp, send_otp_email


def test_register_stores_hashed_otp_and_unverified_user(
    client: TestClient,
    session: Session,
    captured_otps: dict[str, str],
):
    res = client.post(
        "/api/v1/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "Password123!"},
    )
    assert res.status_code == 201
    raw_code = captured_otps["alice@example.com"]
    assert len(raw_code) == 6
    assert raw_code.isdigit()

    user = session.exec(select(User).where(User.email == "alice@example.com")).first()
    assert user is not None
    assert user.is_verified is False

    otp_row = session.exec(select(EmailOTP).where(EmailOTP.user_id == user.id)).first()
    assert otp_row is not None
    assert otp_row.otp_hash != raw_code
    assert otp_row.otp_hash == hash_otp(raw_code)


def test_verify_otp_success_marks_user_verified_and_deletes_otp(
    client: TestClient,
    session: Session,
    captured_otps: dict[str, str],
):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "Password123!"},
    )
    code = captured_otps["bob@example.com"]

    res = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": "bob@example.com", "code": code},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["user"]["is_verified"] is True

    user = session.exec(select(User).where(User.email == "bob@example.com")).first()
    assert user is not None and user.is_verified is True
    remaining = session.exec(select(EmailOTP).where(EmailOTP.user_id == user.id)).all()
    assert remaining == []


def test_wrong_otp_increments_attempts_and_locks_after_five(
    client: TestClient,
    session: Session,
    captured_otps: dict[str, str],
):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Carol", "email": "carol@example.com", "password": "Password123!"},
    )
    real_code = captured_otps["carol@example.com"]
    wrong_code = "000000" if real_code != "000000" else "999999"

    for attempt in range(1, 6):
        res = client.post(
            "/api/v1/auth/verify-otp",
            json={"email": "carol@example.com", "code": wrong_code},
        )
        assert res.status_code == 400
        otp_row = session.exec(
            select(EmailOTP).where(EmailOTP.email == "carol@example.com")
        ).first()
        session.expire_all()
        otp_row = session.exec(
            select(EmailOTP).where(EmailOTP.email == "carol@example.com")
        ).first()
        assert otp_row is not None
        assert otp_row.attempts == attempt

    # Even the correct code is blocked after 5 failed attempts
    locked = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": "carol@example.com", "code": real_code},
    )
    assert locked.status_code == 429


def test_expired_otp_returns_400(
    client: TestClient,
    session: Session,
    captured_otps: dict[str, str],
):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Dave", "email": "dave@example.com", "password": "Password123!"},
    )
    code = captured_otps["dave@example.com"]

    otp_row = session.exec(select(EmailOTP).where(EmailOTP.email == "dave@example.com")).first()
    assert otp_row is not None
    otp_row.expires_at = datetime.now(UTC) - timedelta(minutes=1)
    session.add(otp_row)
    session.commit()

    res = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": "dave@example.com", "code": code},
    )
    assert res.status_code == 400
    assert "expired" in res.json()["detail"].lower()


def test_resend_otp_enforces_60s_cooldown_and_issues_new_code(
    client: TestClient,
    session: Session,
    captured_otps: dict[str, str],
):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Eve", "email": "eve@example.com", "password": "Password123!"},
    )

    too_soon = client.post("/api/v1/auth/resend-otp", json={"email": "eve@example.com"})
    assert too_soon.status_code == 429

    # Move latest OTP created_at back 61 seconds
    otp_row = session.exec(select(EmailOTP).where(EmailOTP.email == "eve@example.com")).first()
    assert otp_row is not None
    otp_row.created_at = datetime.now(UTC) - timedelta(seconds=61)
    session.add(otp_row)
    session.commit()

    ok = client.post("/api/v1/auth/resend-otp", json={"email": "eve@example.com"})
    assert ok.status_code == 200
    assert "eve@example.com" in captured_otps


def test_send_otp_email_uses_brevo_template_and_fallback(monkeypatch, caplog):
    # 1. Missing API key logs [DEV OTP] and skips HTTP call
    monkeypatch.setattr(settings, "BREVO_API_KEY", None)
    with caplog.at_level("INFO"):
        send_otp_email("dev@example.com", "Dev", "123456")
    assert "[DEV OTP] dev@example.com -> 123456" in caplog.text

    # 2. With API key & template ID -> sends template payload
    mock_response = MagicMock()
    mock_response.raise_for_status = MagicMock()
    mock_client_instance = MagicMock()
    mock_client_instance.post.return_value = mock_response
    mock_client_ctx = MagicMock()
    mock_client_ctx.__enter__.return_value = mock_client_instance
    mock_client_ctx.__exit__.return_value = False

    monkeypatch.setattr(settings, "BREVO_API_KEY", "test-key")
    monkeypatch.setattr(settings, "BREVO_SENDER_EMAIL", "noreply@snapledger.app")
    monkeypatch.setattr(settings, "BREVO_SENDER_NAME", "SnapLedger")
    monkeypatch.setattr(settings, "BREVO_OTP_TEMPLATE_ID", "42")
    monkeypatch.setattr("app.services.email.httpx.Client", lambda **kwargs: mock_client_ctx)

    send_otp_email("user@example.com", "John Doe", "654321")
    _, call_kwargs = mock_client_instance.post.call_args
    assert call_kwargs["headers"]["api-key"] == "test-key"
    assert call_kwargs["json"]["templateId"] == 42
    assert call_kwargs["json"]["params"] == {
        "user_name": "John Doe",
        "otp_code": "654321",
        "expires_in": "10 minutes",
    }

    # 3. Without template ID -> sends HTML fallback payload
    monkeypatch.setattr(settings, "BREVO_OTP_TEMPLATE_ID", None)
    send_otp_email("user@example.com", "John Doe", "112233")
    _, fallback_kwargs = mock_client_instance.post.call_args
    assert "templateId" not in fallback_kwargs["json"]
    assert "112233" in fallback_kwargs["json"]["htmlContent"]

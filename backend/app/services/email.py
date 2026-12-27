import hashlib
import hmac
import html
import logging
import secrets

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

BREVO_EMAIL_URL = "https://api.brevo.com/v3/smtp/email"
OTP_EXPIRY_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60
BREVO_TIMEOUT_SECONDS = 15.0


def generate_otp() -> str:
    return str(secrets.randbelow(900000) + 100000)


def hash_otp(otp_code: str) -> str:
    return hashlib.sha256(otp_code.encode("utf-8")).hexdigest()


def verify_otp_hash(otp_code: str, expected_hash: str) -> bool:
    computed = hash_otp(otp_code)
    return hmac.compare_digest(computed, expected_hash)


def _build_brevo_payload(to_email: str, to_name: str, otp_code: str) -> dict:
    sender_email = (settings.BREVO_SENDER_EMAIL or "no-reply@snapledger.local").strip()
    sender_name = (settings.BREVO_SENDER_NAME or "SnapLedger").strip()
    sender = {"name": sender_name, "email": sender_email}
    recipient = [{"email": to_email, "name": to_name}]

    raw_template_id = settings.BREVO_OTP_TEMPLATE_ID
    if raw_template_id is not None and str(raw_template_id).strip():
        return {
            "templateId": int(str(raw_template_id).strip()),
            "sender": sender,
            "to": recipient,
            "params": {
                "user_name": to_name,
                "otp_code": otp_code,
                "expires_in": f"{OTP_EXPIRY_MINUTES} minutes",
            },
        }

    safe_name = html.escape(to_name)
    safe_code = html.escape(otp_code)
    return {
        "sender": sender,
        "to": recipient,
        "subject": "Verify your SnapLedger email",
        "htmlContent": (
            f"<p>Hi {safe_name},</p>"
            f"<p>Your SnapLedger verification code is "
            f"<strong style='font-size:20px;letter-spacing:4px;'>{safe_code}</strong>.</p>"
            f"<p>This code expires in {OTP_EXPIRY_MINUTES} minutes.</p>"
        ),
    }


def send_otp_email(to_email: str, to_name: str, otp_code: str) -> None:
    api_key = (settings.BREVO_API_KEY or "").strip()
    if not api_key:
        logger.info("[DEV OTP] %s -> %s", to_email, otp_code)
        return

    payload = _build_brevo_payload(to_email=to_email, to_name=to_name, otp_code=otp_code)
    headers = {
        "api-key": api_key,
        "content-type": "application/json",
        "accept": "application/json",
    }

    with httpx.Client(timeout=BREVO_TIMEOUT_SECONDS) as client:
        response = client.post(BREVO_EMAIL_URL, json=payload, headers=headers)
        if response.is_error:
            logger.error(
                "Brevo email send failed (status=%s): %s",
                response.status_code,
                response.text,
            )
            response.raise_for_status()

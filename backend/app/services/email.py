import base64
import hashlib
import hmac
import html
import logging
import secrets
from typing import Any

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


def _get_sender() -> dict[str, str]:
    sender_email = (settings.BREVO_SENDER_EMAIL or "no-reply@snapledger.local").strip()
    sender_name = (settings.BREVO_SENDER_NAME or "SnapLedger").strip()
    return {"name": sender_name, "email": sender_email}


def _post_to_brevo(payload: dict[str, Any], api_key: str) -> None:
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


def _build_otp_payload(to_email: str, to_name: str, otp_code: str) -> dict[str, Any]:
    sender = _get_sender()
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

    payload = _build_otp_payload(to_email=to_email, to_name=to_name, otp_code=otp_code)
    _post_to_brevo(payload, api_key)


def _build_invoice_html(
    *,
    client_name: str,
    sender_name: str,
    invoice_number: str,
    amount_display: str,
    due_date: str,
    invoice_url: str,
    line_items: list[dict[str, Any]] | None = None,
    message: str | None = None,
) -> str:
    safe_client = html.escape(client_name)
    safe_sender = html.escape(sender_name)
    safe_number = html.escape(invoice_number)
    safe_amount = html.escape(amount_display)
    safe_due = html.escape(due_date)
    safe_url = html.escape(invoice_url, quote=True)

    note_block = ""
    if message and message.strip():
        safe_message = html.escape(message.strip()).replace("\n", "<br/>")
        note_block = (
            "<div style='margin:16px 0;padding:12px 14px;background:#f8fafc;"
            "border-left:3px solid #4f46e5;color:#334155;font-size:14px;'>"
            f"{safe_message}</div>"
        )

    items_html = ""
    if line_items:
        rows = []
        for item in line_items:
            desc = html.escape(str(item.get("description", "Item")))
            qty = html.escape(str(item.get("qty", 1)))
            rate = html.escape(str(item.get("rate", 0)))
            rows.append(
                f"<tr><td style='padding:8px;border-bottom:1px solid #e2e8f0;'>{desc}</td>"
                f"<td style='padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;'>"
                f"{qty}</td>"
                f"<td style='padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;'>"
                f"{rate}</td></tr>"
            )
        items_html = (
            "<table style='width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;'>"
            "<thead><tr style='background:#f8fafc;color:#64748b;text-align:left;'>"
            "<th style='padding:8px;'>Description</th>"
            "<th style='padding:8px;text-align:right;'>Qty</th>"
            "<th style='padding:8px;text-align:right;'>Rate</th></tr></thead>"
            f"<tbody>{''.join(rows)}</tbody></table>"
        )

    return (
        "<div style='font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;"
        "padding:24px;color:#0f172a;border:1px solid #e2e8f0;border-radius:12px;'>"
        f"<h2 style='margin:0 0 8px;color:#4f46e5;'>Invoice {safe_number}</h2>"
        f"<p style='margin:0 0 16px;font-size:14px;color:#475569;'>"
        f"Hi {safe_client}, {safe_sender} has sent you an invoice.</p>"
        f"{note_block}"
        "<div style='padding:16px;background:#f8fafc;border-radius:8px;margin:16px 0;'>"
        f"<div style='font-size:13px;color:#64748b;'>Amount Due</div>"
        f"<div style='font-size:24px;font-weight:700;margin:4px 0 8px;'>{safe_amount}</div>"
        f"<div style='font-size:13px;color:#475569;'>Due date: <strong>{safe_due}</strong></div>"
        "</div>"
        f"{items_html}"
        "<p style='margin:20px 0 0;'>"
        f"<a href='{safe_url}' style='display:inline-block;padding:10px 18px;"
        "background:#4f46e5;color:#ffffff;text-decoration:none;border-radius:8px;"
        "font-size:14px;font-weight:600;'>View Invoice</a></p>"
        "</div>"
    )


def send_invoice_email(
    *,
    to_email: str,
    client_name: str,
    sender_name: str,
    sender_email: str | None = None,
    invoice_number: str,
    amount_display: str,
    due_date: str,
    invoice_url: str,
    line_items: list[dict[str, Any]] | None = None,
    message: str | None = None,
    pdf_bytes: bytes | None = None,
) -> None:
    api_key = (settings.BREVO_API_KEY or "").strip()
    if not api_key:
        logger.info("[DEV INVOICE EMAIL] %s -> %s", to_email, invoice_number)
        return

    sender = _get_sender()
    recipient = [{"email": to_email, "name": client_name}]

    raw_template_id = settings.BREVO_INVOICE_TEMPLATE_ID
    if raw_template_id is not None and str(raw_template_id).strip():
        payload: dict[str, Any] = {
            "templateId": int(str(raw_template_id).strip()),
            "sender": sender,
            "to": recipient,
            "params": {
                "client_name": client_name,
                "invoice_number": invoice_number,
                "amount": amount_display,
                "due_date": due_date,
                "sender_name": sender_name,
                "reply_to": (sender_email or "").strip(),
                "invoice_url": invoice_url,
                "message": (message or "").strip(),
            },
        }
    else:
        payload = {
            "sender": sender,
            "to": recipient,
            "subject": f"Invoice {invoice_number} from {sender_name}",
            "htmlContent": _build_invoice_html(
                client_name=client_name,
                sender_name=sender_name,
                invoice_number=invoice_number,
                amount_display=amount_display,
                due_date=due_date,
                invoice_url=invoice_url,
                line_items=line_items,
                message=message,
            ),
        }

    if sender_email and sender_email.strip():
        payload["replyTo"] = {
            "name": sender_name,
            "email": sender_email.strip(),
        }

    if pdf_bytes:
        encoded_pdf = base64.b64encode(pdf_bytes).decode("ascii")
        payload["attachment"] = [
            {
                "content": encoded_pdf,
                "name": f"Invoice-{invoice_number}.pdf",
            }
        ]

    _post_to_brevo(payload, api_key)

import base64
from unittest.mock import MagicMock
from uuid import uuid4

import httpx
from fastapi.testclient import TestClient

from app.core.config import settings
from app.services.email import send_invoice_email

_inv_counter = 0


def _create_invoice(client: TestClient, auth_headers: dict[str, str], **overrides) -> dict:
    global _inv_counter
    _inv_counter += 1
    payload = {
        "invoice_number": f"INV-2026-{_inv_counter:04d}",
        "client_name": "Acme Corp",
        "client_email": "billing@acme.example",
        "amount": "12500.00",
        "tax_rate": "18.00",
        "currency": "INR",
        "status": "draft",
        "issue_date": "2026-12-01",
        "due_date": "2026-12-20",
        "line_items": [{"description": "Design Sprint", "qty": 1, "rate": 10000}],
    }
    payload.update(overrides)
    response = client.post("/api/v1/invoices/", headers=auth_headers, json=payload)
    assert response.status_code == 201, response.text
    return response.json()


def test_send_invoice_transitions_draft_to_sent_and_sets_sent_at(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
):
    sent_calls: list[dict] = []

    def fake_send(**kwargs):
        sent_calls.append(kwargs)

    monkeypatch.setattr("app.routers.invoices.send_invoice_email", fake_send)

    invoice = _create_invoice(client, auth_headers, status="draft")
    res = client.post(f"/api/v1/invoices/{invoice['id']}/send", headers=auth_headers)
    assert res.status_code == 200
    body = res.json()
    assert body["invoice"]["status"] == "sent"
    assert body["invoice"]["sent_at"] is not None
    assert "billing@acme.example" in body["message"]
    assert len(sent_calls) == 1
    assert sent_calls[0]["to_email"] == "billing@acme.example"
    assert sent_calls[0]["sender_email"] == "john@example.com"
    assert sent_calls[0]["amount_display"] == "₹12,500.00"
    assert sent_calls[0]["due_date"] == "December 20, 2026"
    assert sent_calls[0]["pdf_bytes"].startswith(b"%PDF-")


def test_send_invoice_supports_to_email_override_and_custom_message(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
):
    captured = {}

    def fake_send(**kwargs):
        captured.update(kwargs)

    monkeypatch.setattr("app.routers.invoices.send_invoice_email", fake_send)

    invoice = _create_invoice(client, auth_headers, client_email=None)
    res = client.post(
        f"/api/v1/invoices/{invoice['id']}/send",
        headers=auth_headers,
        json={"to_email": "override@example.com", "message": "Thanks for your business!"},
    )
    assert res.status_code == 200
    assert captured["to_email"] == "override@example.com"
    assert captured["message"] == "Thanks for your business!"


def test_send_invoice_missing_email_returns_400(
    client: TestClient,
    auth_headers: dict[str, str],
):
    invoice = _create_invoice(client, auth_headers, client_email=None)
    res = client.post(f"/api/v1/invoices/{invoice['id']}/send", headers=auth_headers)
    assert res.status_code == 400


def test_send_invoice_wrong_user_returns_404(
    client: TestClient,
    auth_headers: dict[str, str],
    other_auth_headers: dict[str, str],
):
    invoice = _create_invoice(client, auth_headers)
    res = client.post(f"/api/v1/invoices/{invoice['id']}/send", headers=other_auth_headers)
    assert res.status_code == 404
    assert client.post(f"/api/v1/invoices/{uuid4()}/send", headers=auth_headers).status_code == 404


def test_send_paid_invoice_preserves_paid_status(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
):
    monkeypatch.setattr("app.routers.invoices.send_invoice_email", lambda **kwargs: None)
    invoice = _create_invoice(client, auth_headers, status="paid")
    res = client.post(f"/api/v1/invoices/{invoice['id']}/send", headers=auth_headers)
    assert res.status_code == 200
    assert res.json()["invoice"]["status"] == "paid"
    assert res.json()["invoice"]["sent_at"] is not None


def test_send_invoice_brevo_error_returns_502(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch,
):
    def fake_fail(**kwargs):
        raise httpx.RequestError("Brevo unreachable")

    monkeypatch.setattr("app.routers.invoices.send_invoice_email", fake_fail)
    invoice = _create_invoice(client, auth_headers)
    res = client.post(f"/api/v1/invoices/{invoice['id']}/send", headers=auth_headers)
    assert res.status_code == 502


def test_send_invoice_email_dev_fallback_template_and_attachment(monkeypatch, caplog):
    # 1. Missing API key logs [DEV INVOICE EMAIL]
    monkeypatch.setattr(settings, "BREVO_API_KEY", None)
    with caplog.at_level("INFO"):
        send_invoice_email(
            to_email="client@example.com",
            client_name="Acme",
            sender_name="John Doe",
            invoice_number="INV-001",
            amount_display="INR 1,000.00",
            due_date="2026-12-30",
            invoice_url="http://localhost:3000/invoices",
        )
    assert "[DEV INVOICE EMAIL] client@example.com -> INV-001" in caplog.text

    mock_response = MagicMock()
    mock_response.is_error = False
    mock_client_instance = MagicMock()
    mock_client_instance.post.return_value = mock_response
    mock_client_ctx = MagicMock()
    mock_client_ctx.__enter__.return_value = mock_client_instance
    mock_client_ctx.__exit__.return_value = False

    monkeypatch.setattr(settings, "BREVO_API_KEY", "test-key")
    monkeypatch.setattr(settings, "BREVO_INVOICE_TEMPLATE_ID", "99")
    monkeypatch.setattr("app.services.email.httpx.Client", lambda **kwargs: mock_client_ctx)

    # 2. Dynamic template mode + PDF attachment
    pdf_bytes = b"%PDF-1.4 sample"
    send_invoice_email(
        to_email="client@example.com",
        client_name="Acme",
        sender_name="John Doe",
        sender_email="john@example.com",
        invoice_number="INV-2026-0042",
        amount_display="₹18,500.00",
        due_date="January 15, 2027",
        invoice_url="http://localhost:3000/invoices",
        pdf_bytes=pdf_bytes,
    )
    _, kwargs = mock_client_instance.post.call_args
    assert kwargs["json"]["templateId"] == 99
    assert kwargs["json"]["params"]["reply_to"] == "john@example.com"
    assert kwargs["json"]["replyTo"] == {
        "name": "John Doe",
        "email": "john@example.com",
    }
    assert kwargs["json"]["attachment"] == [
        {
            "content": base64.b64encode(pdf_bytes).decode("ascii"),
            "name": "Invoice-INV-2026-0042.pdf",
        }
    ]

    # 3. HTML fallback mode
    monkeypatch.setattr(settings, "BREVO_INVOICE_TEMPLATE_ID", None)
    send_invoice_email(
        to_email="client@example.com",
        client_name="Acme",
        sender_name="John Doe",
        invoice_number="INV-002",
        amount_display="INR 2,500.00",
        due_date="2026-12-31",
        invoice_url="http://localhost:3000/invoices",
        line_items=[{"description": "API Work", "qty": 2, "rate": 1250}],
        message="Please pay within 7 days.",
    )
    _, fallback_kwargs = mock_client_instance.post.call_args
    assert "templateId" not in fallback_kwargs["json"]
    assert "INV-002" in fallback_kwargs["json"]["htmlContent"]
    assert "API Work" in fallback_kwargs["json"]["htmlContent"]
    assert "Please pay within 7 days." in fallback_kwargs["json"]["htmlContent"]

from uuid import uuid4

from fastapi.testclient import TestClient


def _sample_invoice(number: str = "INV-2026-0001", **overrides) -> dict:
    payload = {
        "invoice_number": number,
        "client_name": "FinStack Technologies",
        "client_email": "billing@finstack.example",
        "client_address": "Bengaluru",
        "client_gstin": "29AABCF1234D1Z5",
        "amount": "11800.00",
        "tax_rate": "18.00",
        "currency": "INR",
        "status": "draft",
        "issue_date": "2026-12-01",
        "due_date": "2026-12-15",
        "line_items": [{"description": "Design Sprint", "qty": 1, "rate": 10000}],
    }
    payload.update(overrides)
    return payload


def test_invoice_crud_and_duplicate_conflict(
    client: TestClient,
    auth_headers: dict[str, str],
):
    create_res = client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json=_sample_invoice(),
    )
    assert create_res.status_code == 201
    invoice = create_res.json()
    inv_id = invoice["id"]
    assert invoice["invoice_number"] == "INV-2026-0001"
    assert len(invoice["line_items"]) == 1

    # Duplicate invoice number returns 409
    dup_res = client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json=_sample_invoice(),
    )
    assert dup_res.status_code == 409

    # Get & Update
    assert client.get(f"/api/v1/invoices/{inv_id}", headers=auth_headers).status_code == 200
    patch_res = client.patch(
        f"/api/v1/invoices/{inv_id}",
        headers=auth_headers,
        json={"status": "paid"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "paid"

    # Delete
    assert client.delete(f"/api/v1/invoices/{inv_id}", headers=auth_headers).status_code == 204
    assert client.get(f"/api/v1/invoices/{inv_id}", headers=auth_headers).status_code == 404


def test_invoice_filters_and_user_isolation(
    client: TestClient,
    auth_headers: dict[str, str],
    other_auth_headers: dict[str, str],
):
    inv1 = client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json=_sample_invoice("INV-2026-0101", status="sent", client_name="Kora Labs"),
    ).json()
    client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json=_sample_invoice("INV-2026-0102", status="overdue", client_name="Acme Corp"),
    )

    by_status = client.get(
        "/api/v1/invoices/",
        headers=auth_headers,
        params={"status": "sent"},
    )
    assert by_status.json()["total"] == 1
    assert by_status.json()["items"][0]["invoice_number"] == "INV-2026-0101"

    by_search = client.get(
        "/api/v1/invoices/",
        headers=auth_headers,
        params={"search": "acme"},
    )
    assert by_search.json()["total"] == 1
    assert by_search.json()["items"][0]["invoice_number"] == "INV-2026-0102"

    # Rejects invalid invoice number pattern
    bad = client.post(
        "/api/v1/invoices/",
        headers=auth_headers,
        json=_sample_invoice("ABC-123"),
    )
    assert bad.status_code == 422

    # Cross-user isolation & missing UUID
    assert client.get("/api/v1/invoices/", headers=other_auth_headers).json()["total"] == 0
    assert (
        client.get(f"/api/v1/invoices/{inv1['id']}", headers=other_auth_headers).status_code == 404
    )
    assert client.get(f"/api/v1/invoices/{uuid4()}", headers=auth_headers).status_code == 404

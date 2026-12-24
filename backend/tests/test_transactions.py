from uuid import uuid4

from fastapi.testclient import TestClient


def test_transactions_require_auth(client: TestClient):
    assert client.get("/api/v1/transactions/").status_code == 401


def test_transaction_crud_lifecycle(client: TestClient, auth_headers: dict[str, str]):
    create_res = client.post(
        "/api/v1/transactions/",
        headers=auth_headers,
        json={
            "type": "expense",
            "amount": "450.50",
            "currency": "INR",
            "merchant": "Swiggy",
            "category": "Food & Dining",
            "transaction_date": "2026-12-20",
            "source": "sms_ai",
            "is_verified": False,
            "ai_confidence": 0.92,
        },
    )
    assert create_res.status_code == 201
    tx = create_res.json()
    tx_id = tx["id"]
    assert tx["merchant"] == "Swiggy"
    assert tx["is_verified"] is False

    get_res = client.get(f"/api/v1/transactions/{tx_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.json()["id"] == tx_id

    patch_res = client.patch(
        f"/api/v1/transactions/{tx_id}",
        headers=auth_headers,
        json={"merchant": "Swiggy Instamart", "is_verified": True},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["merchant"] == "Swiggy Instamart"
    assert patch_res.json()["is_verified"] is True

    delete_res = client.delete(f"/api/v1/transactions/{tx_id}", headers=auth_headers)
    assert delete_res.status_code == 204
    assert client.get(f"/api/v1/transactions/{tx_id}", headers=auth_headers).status_code == 404


def test_transaction_filters_pagination_and_isolation(
    client: TestClient,
    auth_headers: dict[str, str],
    other_auth_headers: dict[str, str],
):
    rows = [
        {
            "type": "expense",
            "amount": "500.00",
            "merchant": "Swiggy Dinner",
            "category": "Food & Dining",
            "transaction_date": "2026-12-10",
            "source": "sms_ai",
        },
        {
            "type": "income",
            "amount": "75000.00",
            "merchant": "FinStack Retainer",
            "category": "Freelance Income",
            "transaction_date": "2026-12-15",
            "source": "manual",
        },
        {
            "type": "expense",
            "amount": "1200.00",
            "merchant": "AWS Hosting",
            "category": "Software & Tools",
            "transaction_date": "2026-11-20",
            "source": "receipt_ai",
        },
    ]
    created_ids = []
    for row in rows:
        res = client.post("/api/v1/transactions/", headers=auth_headers, json=row)
        assert res.status_code == 201
        created_ids.append(res.json()["id"])

    # Search (case-insensitive)
    search_res = client.get(
        "/api/v1/transactions/",
        headers=auth_headers,
        params={"search": "swiggy"},
    )
    assert search_res.status_code == 200
    assert search_res.json()["total"] == 1

    # Filter by type + date_from
    type_res = client.get(
        "/api/v1/transactions/",
        headers=auth_headers,
        params={"type": "income", "date_from": "2026-12-01"},
    )
    assert type_res.json()["total"] == 1
    assert type_res.json()["items"][0]["merchant"] == "FinStack Retainer"

    # Pagination
    page_res = client.get(
        "/api/v1/transactions/",
        headers=auth_headers,
        params={"limit": 1, "offset": 1},
    )
    assert page_res.json()["total"] == 3
    assert len(page_res.json()["items"]) == 1

    # Cross-user isolation
    assert client.get("/api/v1/transactions/", headers=other_auth_headers).json()["total"] == 0
    assert (
        client.get(f"/api/v1/transactions/{created_ids[0]}", headers=other_auth_headers).status_code
        == 404
    )
    assert (
        client.delete(
            f"/api/v1/transactions/{created_ids[0]}", headers=other_auth_headers
        ).status_code
        == 404
    )
    assert client.get(f"/api/v1/transactions/{uuid4()}", headers=auth_headers).status_code == 404

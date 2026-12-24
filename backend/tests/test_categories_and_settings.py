from datetime import date
from decimal import Decimal

from fastapi.testclient import TestClient


def test_categories_auto_seed_and_crud(
    client: TestClient,
    auth_headers: dict[str, str],
    other_auth_headers: dict[str, str],
):
    seeded = client.get("/api/v1/categories/", headers=auth_headers)
    assert seeded.status_code == 200
    assert seeded.json()["total"] == 6

    created = client.post(
        "/api/v1/categories/",
        headers=auth_headers,
        json={"name": "  Subscriptions  ", "type": "expense", "color": "#4F46E5"},
    )
    assert created.status_code == 201
    cat_id = created.json()["id"]
    assert created.json()["name"] == "Subscriptions"

    updated = client.patch(
        f"/api/v1/categories/{cat_id}",
        headers=auth_headers,
        json={"name": "SaaS", "color": "#0EA5E9"},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "SaaS"

    # Cross-user isolation
    assert (
        client.delete(f"/api/v1/categories/{cat_id}", headers=other_auth_headers).status_code == 404
    )

    assert client.delete(f"/api/v1/categories/{cat_id}", headers=auth_headers).status_code == 204


def test_settings_current_month_spend_and_update(
    client: TestClient,
    auth_headers: dict[str, str],
):
    today = date.today().isoformat()
    # Expense today counts
    client.post(
        "/api/v1/transactions/",
        headers=auth_headers,
        json={
            "type": "expense",
            "amount": "1250.50",
            "merchant": "Coffee",
            "category": "Food & Dining",
            "transaction_date": today,
        },
    )
    # Income today does NOT count toward spend
    client.post(
        "/api/v1/transactions/",
        headers=auth_headers,
        json={
            "type": "income",
            "amount": "9000.00",
            "merchant": "Client",
            "category": "Freelance Income",
            "transaction_date": today,
        },
    )

    get_res = client.get("/api/v1/settings/", headers=auth_headers)
    assert get_res.status_code == 200
    assert Decimal(str(get_res.json()["current_month_spend"])) == Decimal("1250.50")

    patch_res = client.patch(
        "/api/v1/settings/",
        headers=auth_headers,
        json={
            "name": "John Updated",
            "default_currency": "usd",
            "monthly_budget": "50000.00",
        },
    )
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["name"] == "John Updated"
    assert updated["default_currency"] == "USD"
    assert Decimal(str(updated["monthly_budget"])) == Decimal("50000.00")


def test_avatar_upload_validation_and_delete(
    client: TestClient,
    auth_headers: dict[str, str],
):
    # Unsupported MIME type -> 415
    bad_type = client.post(
        "/api/v1/settings/avatar",
        headers=auth_headers,
        files={"file": ("doc.pdf", b"%PDF-1.4", "application/pdf")},
    )
    assert bad_type.status_code == 415

    # Empty file -> 400
    empty_res = client.post(
        "/api/v1/settings/avatar",
        headers=auth_headers,
        files={"file": ("empty.png", b"", "image/png")},
    )
    assert empty_res.status_code == 400

    # Oversized file (> 2 MB) -> 413
    too_big = client.post(
        "/api/v1/settings/avatar",
        headers=auth_headers,
        files={"file": ("big.png", b"a" * (2 * 1024 * 1024 + 1), "image/png")},
    )
    assert too_big.status_code == 413

    # Valid PNG upload -> 200 and visible on /auth/me
    png_bytes = b"\x89PNG\r\n\x1a\nfake-png"
    upload_res = client.post(
        "/api/v1/settings/avatar",
        headers=auth_headers,
        files={"file": ("avatar.png", png_bytes, "image/png")},
    )
    assert upload_res.status_code == 200
    avatar_url = upload_res.json()["avatar_url"]
    assert avatar_url.startswith("data:image/png;base64,")

    me_res = client.get("/api/v1/auth/me", headers=auth_headers)
    assert me_res.json()["avatar_url"] == avatar_url

    # Delete clears avatar_url
    del_res = client.delete("/api/v1/settings/avatar", headers=auth_headers)
    assert del_res.status_code == 200
    assert del_res.json()["avatar_url"] is None

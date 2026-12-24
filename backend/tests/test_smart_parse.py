from decimal import Decimal

from fastapi.testclient import TestClient


def test_smart_parse_requires_auth(client: TestClient):
    res = client.post("/api/v1/smart-parse/text", json={"raw_text": "Rs. 450 at Swiggy"})
    assert res.status_code == 401


def test_smart_parse_text_regex_fallback_expense_and_income(
    client: TestClient,
    auth_headers: dict[str, str],
):
    expense_res = client.post(
        "/api/v1/smart-parse/text",
        headers=auth_headers,
        json={
            "raw_text": (
                "Rs. 450.00 debited from A/c XX1234 at Swiggy on 21-Dec-26. UPI Ref: 63541289."
            )
        },
    )
    assert expense_res.status_code == 200
    expense = expense_res.json()
    assert expense["title"] == "Swiggy"
    assert Decimal(str(expense["amount"])) == Decimal("450.00")
    assert expense["type"] == "expense"
    assert expense["source"] == "sms_ai"

    income_res = client.post(
        "/api/v1/smart-parse/text",
        headers=auth_headers,
        json={
            "raw_text": (
                "INR 75,000.00 credited to A/c XX1234 from FinStack via Razorpay on 20-Dec-26."
            )
        },
    )
    assert income_res.status_code == 200
    income = income_res.json()
    assert Decimal(str(income["amount"])) == Decimal("75000.00")
    assert income["type"] == "income"
    assert income["source"] == "sms_ai"


def test_smart_parse_receipt_validation_and_fallback(
    client: TestClient,
    auth_headers: dict[str, str],
):
    # Unsupported content type -> 415
    bad_res = client.post(
        "/api/v1/smart-parse/receipt",
        headers=auth_headers,
        files={"file": ("script.js", b"console.log(1)", "application/javascript")},
    )
    assert bad_res.status_code == 415

    # Empty file -> 400
    empty_res = client.post(
        "/api/v1/smart-parse/receipt",
        headers=auth_headers,
        files={"file": ("empty.txt", b"", "text/plain")},
    )
    assert empty_res.status_code == 400

    # Valid plain-text receipt -> 200
    ok_res = client.post(
        "/api/v1/smart-parse/receipt",
        headers=auth_headers,
        files={
            "file": (
                "bill.txt",
                b"Rs. 4,120.00 paid to BESCOM electricity bill on 15-Dec-26",
                "text/plain",
            )
        },
    )
    assert ok_res.status_code == 200
    draft = ok_res.json()
    assert draft["source"] == "receipt_ai"
    assert Decimal(str(draft["amount"])) == Decimal("4120.00")

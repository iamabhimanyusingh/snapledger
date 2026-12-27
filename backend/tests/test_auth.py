from fastapi.testclient import TestClient


def test_health_check(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "connected"}


def test_register_normalizes_email_and_requires_verification(
    client: TestClient,
    captured_otps: dict[str, str],
):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "  John Doe  ",
            "email": "  John@Example.COM ",
            "password": "Password123!",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "john@example.com"
    assert data["requires_verification"] is True
    assert "john@example.com" in captured_otps


def test_register_duplicate_email_returns_409(client: TestClient):
    payload = {
        "name": "John Doe",
        "email": "dup@example.com",
        "password": "Password123!",
    }
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    duplicate = client.post("/api/v1/auth/register", json=payload)
    assert duplicate.status_code == 409


def test_register_rejects_weak_passwords(client: TestClient):
    for weak_pw in ["short1!", "alllowercase1!", "ALLUPPERCASE1!", "NoDigitsHere!", "NoSpecial123"]:
        res = client.post(
            "/api/v1/auth/register",
            json={"name": "Weak", "email": "weak@example.com", "password": weak_pw},
        )
        assert res.status_code == 422, f"Expected 422 for weak password {weak_pw!r}"


def test_login_valid_and_invalid_credentials(
    client: TestClient,
    captured_otps: dict[str, str],
):
    client.post(
        "/api/v1/auth/register",
        json={
            "name": "John Doe",
            "email": "login@example.com",
            "password": "Password123!",
        },
    )

    # First login sends OTP and requires verification
    ok = client.post(
        "/api/v1/auth/login",
        json={"email": "LOGIN@example.com", "password": "Password123!"},
    )
    assert ok.status_code == 200
    assert ok.json()["requires_verification"] is True
    assert ok.json()["email"] == "login@example.com"

    # Verify OTP returns JWT
    verify_res = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": "login@example.com", "code": captured_otps["login@example.com"]},
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["access_token"]

    # Verified user logging in again ALSO receives an OTP (2FA)
    captured_otps.clear()
    second_login = client.post(
        "/api/v1/auth/login",
        json={"email": "login@example.com", "password": "Password123!"},
    )
    assert second_login.status_code == 200
    assert second_login.json()["requires_verification"] is True
    assert "login@example.com" in captured_otps

    bad_pw = client.post(
        "/api/v1/auth/login",
        json={"email": "login@example.com", "password": "wrong"},
    )
    assert bad_pw.status_code == 401

    unknown = client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "Password123!"},
    )
    assert unknown.status_code == 401


def test_me_requires_valid_bearer_token(client: TestClient, auth_headers: dict[str, str]):
    assert client.get("/api/v1/auth/me").status_code == 401
    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer invalid.jwt.token"},
        ).status_code
        == 401
    )

    me = client.get("/api/v1/auth/me", headers=auth_headers)
    assert me.status_code == 200
    assert me.json()["email"] == "john@example.com"
    assert me.json()["is_verified"] is True

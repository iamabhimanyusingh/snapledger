from fastapi.testclient import TestClient


def test_health_check(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "connected"}


def test_register_normalizes_email_and_returns_token(client: TestClient):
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
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == "john@example.com"
    assert data["user"]["name"] == "John Doe"
    assert data["user"]["avatar_url"] is None


def test_register_duplicate_email_returns_409(client: TestClient):
    payload = {
        "name": "John Doe",
        "email": "dup@example.com",
        "password": "Password123!",
    }
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    duplicate = client.post("/api/v1/auth/register", json=payload)
    assert duplicate.status_code == 409


def test_login_valid_and_invalid_credentials(client: TestClient):
    client.post(
        "/api/v1/auth/register",
        json={
            "name": "John Doe",
            "email": "login@example.com",
            "password": "Password123!",
        },
    )

    ok = client.post(
        "/api/v1/auth/login",
        json={"email": "LOGIN@example.com", "password": "Password123!"},
    )
    assert ok.status_code == 200
    assert ok.json()["access_token"]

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

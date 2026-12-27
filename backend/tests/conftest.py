import os
from collections.abc import Generator

# Ensure tests never require a real .env or remote Postgres instance.
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("ENVIRONMENT", "development")
os.environ["AI_API_KEY"] = ""
os.environ["BREVO_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402
from sqlmodel import Session, SQLModel, create_engine  # noqa: E402

from app.core.database import get_session  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Category, EmailOTP, Invoice, Transaction, User  # noqa: F401, E402


@pytest.fixture
def engine():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(test_engine)
    yield test_engine
    SQLModel.metadata.drop_all(test_engine)
    test_engine.dispose()


@pytest.fixture
def session(engine) -> Generator[Session, None, None]:
    with Session(engine) as db_session:
        yield db_session


@pytest.fixture
def captured_otps(monkeypatch) -> dict[str, str]:
    otps: dict[str, str] = {}

    def fake_send_otp_email(*, to_email: str, to_name: str, otp_code: str) -> None:
        otps[to_email] = otp_code

    monkeypatch.setattr("app.routers.auth.send_otp_email", fake_send_otp_email)
    return otps


@pytest.fixture
def client(engine, captured_otps) -> Generator[TestClient, None, None]:
    def override_get_session() -> Generator[Session, None, None]:
        with Session(engine) as db_session:
            yield db_session

    app.dependency_overrides[get_session] = override_get_session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _register_and_get_headers(
    client: TestClient,
    captured_otps: dict[str, str],
    *,
    name: str,
    email: str,
    password: str = "StrongPass123!",
) -> dict[str, str]:
    response = client.post(
        "/api/v1/auth/register",
        json={"name": name, "email": email, "password": password},
    )
    assert response.status_code == 201, response.text
    code = captured_otps[email.strip().lower()]
    verify_res = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "code": code},
    )
    assert verify_res.status_code == 200, verify_res.text
    token = verify_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers(client: TestClient, captured_otps: dict[str, str]) -> dict[str, str]:
    return _register_and_get_headers(
        client,
        captured_otps,
        name="John Doe",
        email="john@example.com",
    )


@pytest.fixture
def other_auth_headers(client: TestClient, captured_otps: dict[str, str]) -> dict[str, str]:
    return _register_and_get_headers(
        client,
        captured_otps,
        name="Jane Doe",
        email="jane@example.com",
    )

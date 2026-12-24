from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.core.config import DEFAULT_JWT_SECRET_KEY, Settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_production_rejects_default_or_blank_jwt_secret():
    with pytest.raises(ValidationError):
        Settings(
            DATABASE_URL="sqlite://",
            ENVIRONMENT="production",
            JWT_SECRET_KEY=DEFAULT_JWT_SECRET_KEY,
        )

    with pytest.raises(ValidationError):
        Settings(
            DATABASE_URL="sqlite://",
            ENVIRONMENT="prod",
            JWT_SECRET_KEY="   ",
        )


def test_production_accepts_strong_jwt_secret():
    cfg = Settings(
        DATABASE_URL="sqlite://",
        ENVIRONMENT="production",
        JWT_SECRET_KEY="a-very-strong-unique-production-secret-key",
    )
    assert cfg.ENVIRONMENT == "production"


def test_development_allows_default_secret_and_parses_cors():
    cfg = Settings(
        DATABASE_URL="sqlite://",
        ENVIRONMENT="development",
        CORS_ORIGINS="http://localhost:3000, https://snapledger.example ",
    )
    assert cfg.cors_origins_list == [
        "http://localhost:3000",
        "https://snapledger.example",
    ]


def test_password_hash_and_verify():
    hashed = hash_password("MySecret123!")
    assert hashed != "MySecret123!"
    assert verify_password("MySecret123!", hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_create_and_decode():
    user_id = uuid4()
    token = create_access_token(user_id)
    assert decode_access_token(token) == user_id
    assert decode_access_token("not-a-valid-jwt") is None

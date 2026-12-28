from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEFAULT_JWT_SECRET_KEY = "dev-insecure-secret-change-in-production"


class Settings(BaseSettings):
    DATABASE_URL: str
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:3000"
    AI_API_KEY: str | None = None
    AI_MODEL: str = "gemini-2.5-flash"
    JWT_SECRET_KEY: str = DEFAULT_JWT_SECRET_KEY
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    BREVO_API_KEY: str | None = None
    BREVO_SENDER_EMAIL: str | None = None
    BREVO_SENDER_NAME: str = "SnapLedger"
    BREVO_OTP_TEMPLATE_ID: int | str | None = None
    BREVO_INVOICE_TEMPLATE_ID: int | str | None = None
    FRONTEND_URL: str = "http://localhost:3000"

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if self.ENVIRONMENT.strip().lower() in {"production", "prod"}:
            secret = self.JWT_SECRET_KEY.strip()
            if not secret or secret == DEFAULT_JWT_SECRET_KEY:
                raise ValueError(
                    "JWT_SECRET_KEY must be set to a strong unique value "
                    "when ENVIRONMENT is production."
                )
        return self

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

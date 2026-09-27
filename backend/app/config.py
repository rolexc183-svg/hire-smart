from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Hire Smart API"
    environment: str = "development"
    database_url: str = "sqlite:///./hire_smart.db"
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 720
    upload_dir: str = "uploads"
    max_upload_mb: int = 5
    frontend_origin: str = "http://localhost:5173"
    admin_email: str = "admin@hiresmart.com"
    admin_password: str = "Admin123!"
    admin_name: str = "Hire Smart Admin"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()

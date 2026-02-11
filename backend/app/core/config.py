from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    app_name: str = "Kiro"
    debug: bool = False
    version: str = "1.0.0"

    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/kiro"
    redis_url: str = "redis://localhost:6379/0"

    secret_key: str = "kiro-dev-secret-key-2025"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    jikan_base_url: str = "https://api.jikan.moe/v4"
    anilist_base_url: str = "https://graphql.anilist.co"

    google_client_id: str = ""
    google_client_secret: str = ""

    cors_origins: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    cache_ttl_seconds: int = 3600
    rate_limit_calls: int = 3
    rate_limit_period: int = 1

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()

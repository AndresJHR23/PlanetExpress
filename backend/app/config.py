"""Configuración de la aplicación desde variables de entorno."""
from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache

# .env siempre en la carpeta backend (junto a app/)
_BACKEND_ROOT = Path(__file__).resolve().parent.parent
_ENV_FILE = _BACKEND_ROOT / ".env"


class Settings(BaseSettings):
    """Variables de entorno para Planet Express Shipping Tracker."""

    # Database
    DATABASE_URL: str = "postgresql://planetexpress:planetexpress@localhost:5433/planet_express"

    # JWT
    SECRET_KEY: str = "change-me-in-production-use-openssl-rand-hex-32"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # App
    API_V1_PREFIX: str = "/api"
    PROJECT_NAME: str = "Planet Express Shipping Tracker"

    # AI Chat (Futurama)
    OPENAI_API_KEY: str = ""

    class Config:
        env_file = str(_ENV_FILE) if _ENV_FILE.exists() else ".env"
        case_sensitive = True


@lru_cache
def get_settings() -> Settings:
    return Settings()

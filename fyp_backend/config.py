"""
Configuration settings for the FastAPI chatbot backend
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database Configuration
    DB_NAME: str = "it_catalyst_dev"
    DB_USER: str = "postgres"
    DB_PASS: str = "root"
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432

    # JWT Configuration (must match Node.js backend)
    JWT_SECRET: str = "default-secret-key-change-in-production"
    JWT_ACCESS_EXPIRY: str = "15m"

    # OpenAI Configuration
    OPENAI_API_KEY: str = ""

    # Server Configuration
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001,http://localhost:5173"

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    @property
    def database_url(self) -> str:
        """Generate PostgreSQL database URL"""
        return f"postgresql+psycopg://{self.DB_USER}:{self.DB_PASS}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS origins from comma-separated string"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()


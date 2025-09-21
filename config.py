import os
from typing import List
from pydantic import BaseSettings, Field

class Settings(BaseSettings):
    """Application settings with environment variable support."""
    
    # API Configuration
    gemini_api_key: str = Field(..., env="GEMINI_API_KEY")
    
    # Database Configuration
    database_url: str = Field(
        default="postgresql://postgres:password@localhost:5432/aicodegen",
        env="DATABASE_URL"
    )
    
    # Redis Configuration (for caching and session storage)
    redis_url: str = Field(
        default="redis://localhost:6379/0",
        env="REDIS_URL"
    )
    
    # Security Configuration
    allowed_hosts: List[str] = Field(
        default=["localhost", "127.0.0.1", "0.0.0.0"],
        env="ALLOWED_HOSTS"
    )
    
    cors_origins: List[str] = Field(
        default=[
            "http://localhost:3000",
            "http://localhost:5173",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:5173"
        ],
        env="CORS_ORIGINS"
    )
    
    # Application Configuration
    app_name: str = Field(default="AI Code Generation Backend", env="APP_NAME")
    debug: bool = Field(default=False, env="DEBUG")
    log_level: str = Field(default="INFO", env="LOG_LEVEL")
    
    # Generation Configuration
    max_concurrent_generations: int = Field(default=5, env="MAX_CONCURRENT_GENERATIONS")
    generation_timeout_minutes: int = Field(default=30, env="GENERATION_TIMEOUT_MINUTES")
    cleanup_interval_hours: int = Field(default=24, env="CLEANUP_INTERVAL_HOURS")
    
    # File Storage Configuration
    generated_apps_path: str = Field(default="generated_apps", env="GENERATED_APPS_PATH")
    max_file_size_mb: int = Field(default=100, env="MAX_FILE_SIZE_MB")
    
    # Rate Limiting
    rate_limit_per_minute: int = Field(default=10, env="RATE_LIMIT_PER_MINUTE")
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False

# Global settings instance
settings = Settings()

from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pydantic_settings import BaseSettings
from pydantic import ConfigDict
from typing import Generator

# Load environment variables
class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./recruiter.db"
    
    model_config = ConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_ignore_empty=True,
        case_sensitive=True,
        extra="ignore"  # Ignore extra fields from .env or environment if they don't match
    )

settings = Settings()

# Create SQLAlchemy engine
# For SQLite, we need to set check_same_thread=False to allow multiple threads
try:
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL.lower() else {},
        echo=False,  # Set to True for SQL query logging
        pool_pre_ping=True,  # Verify connections before using
    )
    # Test connection
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    print(f"[OK] Database connection successful: {settings.DATABASE_URL}")
except Exception as e:
    print(f"[ERROR] Database connection failed: {e}")
    print(f"  DATABASE_URL: {settings.DATABASE_URL}")
    print("  Please check your .env file and ensure the database path is correct.")
    raise

# SessionLocal factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base declarative class for models
Base = declarative_base()

# Dependency function for FastAPI to get database session
def get_db() -> Generator:
    """
    FastAPI dependency function that provides a database session.
    Yields a database session and ensures it's closed after use.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Initialize database - creates all tables
def init_db() -> None:
    """
    Initialize the database by creating all tables defined in models.
    Call this function once at application startup.
    """
    try:
        Base.metadata.create_all(bind=engine)
        print("[OK] Database tables initialized successfully")
    except Exception as e:
        print(f"[ERROR] Failed to initialize database tables: {e}")
        raise


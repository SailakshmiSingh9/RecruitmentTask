from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime

from .database import Base


class User(Base):
    """User model for recruiters and administrators"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="recruiter", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    # Relationships
    applications = relationship("Application", back_populates="recruiter", foreign_keys="Application.recruiter_id")
    interviews_created = relationship("Interview", back_populates="creator", foreign_keys="Interview.created_by")


class Application(Base):
    """Application model for job applications"""
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    candidate_name = Column(String(255), nullable=False)
    candidate_email = Column(String(255), nullable=False)
    resume_filename = Column(String(500), nullable=True)
    status = Column(String(50), default="pending", nullable=False)
    # Extended candidate profile fields for richer recruiter workflow
    position = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    experience_years = Column(Integer, nullable=True)
    skills = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    applied_at = Column(DateTime, server_default=func.now(), nullable=False)
    recruiter_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships
    recruiter = relationship("User", back_populates="applications", foreign_keys=[recruiter_id])
    interviews = relationship("Interview", back_populates="application", cascade="all, delete-orphan")


class Interview(Base):
    """Interview model for scheduled interviews"""
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=False)
    scheduled_datetime = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    # Relationships
    application = relationship("Application", back_populates="interviews")
    creator = relationship("User", back_populates="interviews_created", foreign_keys=[created_by])


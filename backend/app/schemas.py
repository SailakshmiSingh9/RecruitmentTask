from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator
from datetime import datetime
from typing import Optional, List


# User Schemas
class UserCreate(BaseModel):
    """Schema for creating a new user"""
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str
    role: str = Field(default="recruiter", max_length=50)
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v
    
    @field_validator('username')
    @classmethod
    def validate_username(cls, v):
        if len(v) < 3:
            raise ValueError('Username must be at least 3 characters long')
        return v
    
    @field_validator('role')
    @classmethod
    def validate_role(cls, v):
        allowed_roles = ['admin', 'recruiter']
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of: {", ".join(allowed_roles)}')
        return v

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    """Schema for user login"""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema for user response (excluding sensitive data)"""
    id: int
    email: str
    username: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserWithStatsResponse(BaseModel):
    """Schema for user response with activity statistics"""
    id: int
    email: str
    username: str
    role: str
    is_active: bool
    created_at: datetime
    applications_count: int
    interviews_count: int

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    """Schema for JWT token response"""
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Schema for token data"""
    email: Optional[str] = None


# Interview Schemas (defined first because ApplicationResponse uses it)
class InterviewCreate(BaseModel):
    """Schema for creating a new interview"""
    application_id: int
    scheduled_datetime: str  # As string as per requirements
    notes: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class InterviewResponse(BaseModel):
    """Schema for interview response with all fields"""
    id: int
    application_id: int
    scheduled_datetime: datetime
    notes: Optional[str]
    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Application Schemas
class ApplicationCreate(BaseModel):
    """Schema for creating a new application"""
    candidate_name: str
    candidate_email: EmailStr
    resume_filename: str

    model_config = ConfigDict(from_attributes=True)


class ApplicationResponse(BaseModel):
    """Schema for application response with all fields including interviews list"""
    id: int
    candidate_name: str
    candidate_email: str
    resume_filename: Optional[str]
    status: str
    position: Optional[str] = None
    phone: Optional[str] = None
    experience_years: Optional[int] = None
    skills: Optional[str] = None
    location: Optional[str] = None
    applied_at: datetime
    recruiter_id: Optional[int]
    interviews: List[InterviewResponse] = []

    model_config = ConfigDict(from_attributes=True)


class ApplicationShortlist(BaseModel):
    """Schema for shortlisting an application"""
    application_id: int


class ApplicationStatusStats(BaseModel):
    """Aggregate statistics for applications by status"""
    total: int
    pending: int
    shortlisted: int
    interviewed: int
    hired: int
    rejected: int
    on_hold: int


class PaginatedApplicationsResponse(BaseModel):
    """Paginated list of applications with metadata and status stats"""
    items: List[ApplicationResponse]
    total: int
    page: int
    per_page: int
    total_pages: int
    has_next: bool
    has_prev: bool
    stats: ApplicationStatusStats


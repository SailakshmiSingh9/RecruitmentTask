from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload
from sqlalchemy import or_, func
from typing import List, Optional
from datetime import datetime
import os
import shutil
from pathlib import Path

from ..database import get_db
from ..models import Application, Interview
from ..schemas import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationShortlist,
    InterviewCreate,
    InterviewResponse,
    PaginatedApplicationsResponse,
    ApplicationStatusStats
)
from ..dependencies import require_recruiter_role
from ..models import User

router = APIRouter(tags=["applications"])

# Upload configuration (relative to backend directory)
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads", "resumes")
os.makedirs(UPLOAD_DIR, exist_ok=True)
ALLOWED_EXTENSIONS = {'.pdf', '.doc', '.docx'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def secure_filename(filename: str) -> str:
    """Create a secure filename by removing/replacing unsafe characters"""
    import re
    # Remove any path components
    filename = os.path.basename(filename)
    # Replace unsafe characters
    filename = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
    return filename

def validate_resume_file(file: UploadFile):
    """Validate resume file type and size"""
    # Check file extension
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided"
        )
    
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    return True


@router.get("/applications", response_model=PaginatedApplicationsResponse)
def list_applications(
    page: int = Query(1, ge=1, description="Page number (starts at 1)"),
    per_page: int = Query(10, ge=1, le=100, description="Items per page"),
    status: Optional[str] = Query(None, alias="status", description="Filter by application status"),
    search: Optional[str] = Query(None, description="Search by name, email, or position"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    List applications with pagination, filtering, and search.
    Requires recruiter role.
    
    Args:
        page: Page number (default: 1)
        per_page: Items per page (default: 10, max: 100)
        status: Optional status filter
        search: Optional search term (searches name, email, position)
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Paginated applications with metadata and stats
    """
    try:
        # Base query with interviews
        query = db.query(Application).options(
            joinedload(Application.interviews)
        )
        
        # Apply status filter if provided
        if status:
            query = query.filter(Application.status == status)
        
        # Apply search filter if provided
        if search:
            search_term = f"%{search.lower()}%"
            # Build search conditions - handle NULL position field
            search_conditions = [
                Application.candidate_name.ilike(search_term),
                Application.candidate_email.ilike(search_term)
            ]
            # Use coalesce to handle NULL values in position
            search_conditions.append(
                func.coalesce(Application.position, '').ilike(search_term)
            )
            query = query.filter(or_(*search_conditions))
        
        # Get total count before pagination
        total = query.count()
        
        # Apply pagination
        offset = (page - 1) * per_page
        applications = query.order_by(Application.applied_at.desc()).offset(offset).limit(per_page).all()
        
        # Calculate pagination metadata
        total_pages = (total + per_page - 1) // per_page if total > 0 else 1
        has_next = page < total_pages
        has_prev = page > 1
        
        # Get status statistics (from all applications, not just current page)
        stats_query = db.query(Application)
        if search:
            search_term = f"%{search.lower()}%"
            # Build search conditions - handle NULL position field
            search_conditions = [
                Application.candidate_name.ilike(search_term),
                Application.candidate_email.ilike(search_term)
            ]
            # Use coalesce to handle NULL values in position
            search_conditions.append(
                func.coalesce(Application.position, '').ilike(search_term)
            )
            stats_query = stats_query.filter(or_(*search_conditions))
        
        stats = ApplicationStatusStats(
            total=stats_query.count(),
            pending=stats_query.filter(Application.status == "pending").count(),
            shortlisted=stats_query.filter(Application.status == "shortlisted").count(),
            interviewed=stats_query.filter(Application.status == "interviewed").count(),
            hired=stats_query.filter(Application.status == "hired").count(),
            rejected=stats_query.filter(Application.status == "rejected").count(),
            on_hold=stats_query.filter(Application.status == "on-hold").count()
        )
        
        return PaginatedApplicationsResponse(
            items=applications,
            total=total,
            page=page,
            per_page=per_page,
            total_pages=total_pages,
            has_next=has_next,
            has_prev=has_prev,
            stats=stats
        )
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        import traceback
        error_msg = str(e)
        print(f"\n[ERROR] Error in list_applications: {error_msg}")
        traceback.print_exc()
        
        # Return a more user-friendly error message
        detail_msg = "Failed to fetch applications. Please check backend logs for details."
        if "database" in error_msg.lower() or "connection" in error_msg.lower():
            detail_msg = "Database connection error. Please ensure the database is running."
        elif "serialize" in error_msg.lower() or "pydantic" in error_msg.lower():
            detail_msg = "Data serialization error. Please check application data format."
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=detail_msg
        )


@router.post("/applications", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def create_application(
    candidate_name: str = Form(...),
    candidate_email: str = Form(...),
    resume: UploadFile = File(...),
    current_user: User = Depends(require_recruiter_role),
    db: Session = Depends(get_db)
):
    """
    Create a new job application with resume upload.
    Requires recruiter role.
    
    Args:
        candidate_name: Candidate's full name
        candidate_email: Candidate's email address
        resume: Resume file (PDF, DOC, or DOCX, max 5MB)
        current_user: Current authenticated recruiter user
        db: Database session
        
    Returns:
        Created application details
    """
    # Validate file
    validate_resume_file(resume)
    
    # Check file size
    file_content = await resume.read()
    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size: 5MB"
        )
    
    # Create unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_ext = os.path.splitext(resume.filename)[1]
    safe_name = secure_filename(candidate_name.replace(' ', '_'))
    safe_filename = f"{safe_name}_{timestamp}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file_content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    # Create application record
    new_application = Application(
        candidate_name=candidate_name,
        candidate_email=candidate_email,
        resume_filename=safe_filename,
        status="pending",
        recruiter_id=current_user.id
    )
    
    db.add(new_application)
    db.commit()
    db.refresh(new_application)
    
    return new_application


@router.post("/shortlist", response_model=ApplicationResponse)
def shortlist_application(
    shortlist_data: ApplicationShortlist,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Update application status to "shortlisted".
    Requires recruiter role.
    
    Args:
        shortlist_data: Application ID to shortlist
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Updated application details
        
    Raises:
        HTTPException: 404 if application not found
    """
    application = db.query(Application).filter(
        Application.id == shortlist_data.application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    application.status = "shortlisted"
    application.recruiter_id = current_user.id
    
    db.commit()
    db.refresh(application)
    
    return application


@router.post("/reject", response_model=ApplicationResponse)
def reject_application(
    application_data: ApplicationShortlist,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Reject a candidate application (update status to "rejected").
    Requires recruiter role.
    
    Args:
        application_data: Application ID to reject
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Updated application details
        
    Raises:
        HTTPException: 404 if application not found
    """
    application = db.query(Application).filter(
        Application.id == application_data.application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    application.status = "rejected"
    application.recruiter_id = current_user.id
    
    db.commit()
    db.refresh(application)
    
    return application


@router.post("/hire", response_model=ApplicationResponse)
def hire_application(
    application_data: ApplicationShortlist,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Mark candidate as hired (update status to "hired").
    Requires recruiter role.
    Only allows hiring candidates who have been interviewed.
    
    Args:
        application_data: Application ID to hire
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Updated application details
        
    Raises:
        HTTPException: 404 if application not found, 400 if status is not "interviewed"
    """
    application = db.query(Application).filter(
        Application.id == application_data.application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    if application.status != "interviewed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only hire candidates who have been interviewed"
        )
    
    application.status = "hired"
    application.recruiter_id = current_user.id
    
    db.commit()
    db.refresh(application)
    
    return application


@router.post("/on-hold", response_model=ApplicationResponse)
def put_on_hold(
    application_data: ApplicationShortlist,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Put candidate application on hold (update status to "on-hold").
    Requires recruiter role.
    
    Args:
        application_data: Application ID to put on hold
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Updated application details
        
    Raises:
        HTTPException: 404 if application not found
    """
    application = db.query(Application).filter(
        Application.id == application_data.application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    application.status = "on-hold"
    application.recruiter_id = current_user.id
    
    db.commit()
    db.refresh(application)
    
    return application


@router.post("/schedule-interview", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)
def schedule_interview(
    interview_data: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Create interview record and update application status to "interviewed".
    Sends email notification (simulated - logs to console).
    Requires recruiter role.
    
    Args:
        interview_data: Interview creation data (application_id, scheduled_datetime, notes)
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Created interview details
        
    Raises:
        HTTPException: 404 if application not found
    """
    # Check if application exists
    application = db.query(Application).filter(
        Application.id == interview_data.application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    # Convert string datetime to datetime object
    # Handle ISO format strings from frontend (e.g., "2024-01-15T10:30:00.000Z")
    try:
        dt_str = interview_data.scheduled_datetime
        # Remove 'Z' and replace with '+00:00' for timezone-aware parsing
        if dt_str.endswith('Z'):
            dt_str = dt_str.replace('Z', '+00:00')
        scheduled_dt = datetime.fromisoformat(dt_str)
    except (ValueError, AttributeError) as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid datetime format: {interview_data.scheduled_datetime}. Expected ISO format (e.g., '2024-01-15T10:30:00')."
        )
    
    # Create interview
    new_interview = Interview(
        application_id=interview_data.application_id,
        scheduled_datetime=scheduled_dt,
        notes=interview_data.notes,
        created_by=current_user.id
    )
    
    db.add(new_interview)
    
    # Update application status to "interviewed"
    application.status = "interviewed"
    application.recruiter_id = current_user.id
    
    db.commit()
    db.refresh(new_interview)
    
    # Simulate email notification
    print("\n" + "="*60)
    print("📧 EMAIL NOTIFICATION (Simulated)")
    print("="*60)
    print(f"To: {application.candidate_email}")
    print(f"Subject: Interview Scheduled - {application.candidate_name}")
    print(f"\nDear {application.candidate_name},")
    print(f"\nYour interview has been scheduled for:")
    print(f"Date & Time: {interview_data.scheduled_datetime}")
    if interview_data.notes:
        print(f"Notes: {interview_data.notes}")
    print(f"\nWe look forward to meeting you!")
    print(f"\nBest regards,")
    print(f"{current_user.username} (Recruiter)")
    print("="*60 + "\n")
    
    return new_interview


@router.get("/applications/{application_id}/resume")
def download_resume(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter_role)
):
    """
    Download resume file for an application.
    Requires recruiter role.
    
    Args:
        application_id: Application ID
        db: Database session
        current_user: Current authenticated recruiter user
        
    Returns:
        Resume file for download
        
    Raises:
        HTTPException: 404 if application not found or no resume
    """
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    if not application.resume_filename:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found for this application"
        )
    
    file_path = os.path.join(UPLOAD_DIR, application.resume_filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file not found on server"
        )
    
    return FileResponse(
        path=file_path,
        filename=application.resume_filename,
        media_type='application/octet-stream'
    )


@router.post("/applications/{application_id}/upload-resume", response_model=ApplicationResponse)
async def upload_resume(
    application_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(require_recruiter_role),
    db: Session = Depends(get_db)
):
    """
    Upload or replace resume for an existing application.
    Requires recruiter role.
    
    Args:
        application_id: Application ID
        file: Resume file (PDF, DOC, or DOCX, max 5MB)
        current_user: Current authenticated recruiter user
        db: Database session
        
    Returns:
        Updated application details
        
    Raises:
        HTTPException: 404 if application not found, 400 for validation errors
    """
    # Get application
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    # Validate file
    validate_resume_file(file)
    
    # Check file size
    file_content = await file.read()
    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size: 5MB"
        )
    
    # Delete old file if exists
    if application.resume_filename:
        old_file_path = os.path.join(UPLOAD_DIR, application.resume_filename)
        if os.path.exists(old_file_path):
            try:
                os.remove(old_file_path)
            except Exception:
                pass  # Ignore errors when deleting old file
    
    # Create unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_ext = os.path.splitext(file.filename)[1]
    safe_name = secure_filename(application.candidate_name.replace(' ', '_'))
    safe_filename = f"{safe_name}_{timestamp}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file_content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    # Update application record
    application.resume_filename = safe_filename
    db.commit()
    db.refresh(application)
    
    return application


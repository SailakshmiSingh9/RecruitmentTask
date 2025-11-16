from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from ..database import get_db
from ..models import User, Application, Interview
from ..schemas import UserWithStatsResponse
from ..dependencies import require_admin_role

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=List[UserWithStatsResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin_role)
):
    """
    Get all users (recruiters and admins) with their activity statistics.
    Requires admin role.
    
    Args:
        db: Database session
        current_user: Current authenticated admin user
        
    Returns:
        List of users with their activity statistics
    """
    # Get all users with their activity counts
    users = db.query(User).all()
    
    result = []
    for user in users:
        # Count applications created by this user
        applications_count = db.query(func.count(Application.id)).filter(
            Application.recruiter_id == user.id
        ).scalar() or 0
        
        # Count interviews created by this user
        interviews_count = db.query(func.count(Interview.id)).filter(
            Interview.created_by == user.id
        ).scalar() or 0
        
        user_dict = {
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at,
            "applications_count": applications_count,
            "interviews_count": interviews_count
        }
        result.append(user_dict)
    
    return result


@router.get("/users/{user_id}/activities")
def get_user_activities(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin_role)
):
    """
    Get detailed activities for a specific user.
    Requires admin role.
    
    Args:
        user_id: User ID to get activities for
        db: Database session
        current_user: Current authenticated admin user
        
    Returns:
        User activities including applications and interviews
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get applications managed by this user
    applications = db.query(Application).filter(
        Application.recruiter_id == user.id
    ).all()
    
    # Get interviews created by this user
    interviews = db.query(Interview).filter(
        Interview.created_by == user.id
    ).all()
    
    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "username": user.username,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at
        },
        "applications": [
            {
                "id": app.id,
                "candidate_name": app.candidate_name,
                "candidate_email": app.candidate_email,
                "status": app.status,
                "applied_at": app.applied_at
            }
            for app in applications
        ],
        "interviews": [
            {
                "id": interview.id,
                "application_id": interview.application_id,
                "scheduled_datetime": interview.scheduled_datetime,
                "notes": interview.notes,
                "created_at": interview.created_at
            }
            for interview in interviews
        ],
        "statistics": {
            "total_applications": len(applications),
            "total_interviews": len(interviews),
            "applications_by_status": {
                status_val: len([a for a in applications if a.status == status_val])
                for status_val in set(app.status for app in applications)
            }
        }
    }


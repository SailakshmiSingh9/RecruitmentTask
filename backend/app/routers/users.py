from fastapi import APIRouter, Depends

from ..dependencies import get_current_active_user
from ..models import User
from ..schemas import UserResponse

router = APIRouter(prefix="/user", tags=["users"])


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    """
    Get current authenticated user's information.
    
    Args:
        current_user: Current active user from dependency injection
        
    Returns:
        Current user details (excluding password)
    """
    return current_user


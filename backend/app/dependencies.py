from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from .database import get_db
from .models import User
from .auth import verify_token

# OAuth2PasswordBearer instance for token extraction
# Note: tokenUrl is just for Swagger UI documentation
# Using a different path to avoid conflicts with our custom login endpoint
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """
    Dependency function to get the current authenticated user from JWT token.
    
    Args:
        token: JWT token extracted from Authorization header
        db: Database session
        
    Returns:
        User object if token is valid
        
    Raises:
        HTTPException: 401 if token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Verify token and get email
    email = verify_token(token, credentials_exception)
    
    # Get user from database
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    
    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Dependency function to get the current active user.
    
    Args:
        current_user: User from get_current_user dependency
        
    Returns:
        Active User object
        
    Raises:
        HTTPException: 400 if user is inactive
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    return current_user


def require_recruiter_role(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency function to require recruiter OR admin role.
    
    Args:
        current_user: Active user from get_current_active_user dependency
        
    Returns:
        User object with recruiter or admin role
        
    Raises:
        HTTPException: 403 if user doesn't have recruiter or admin role
    """
    if current_user.role not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. Recruiter or Admin role required. Your role: {current_user.role}"
        )
    return current_user


def require_admin_role(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency function to require admin role.
    
    Args:
        current_user: Active user from get_current_active_user dependency
        
    Returns:
        User object with admin role
        
    Raises:
        HTTPException: 403 if user doesn't have admin role
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions. Admin role required."
        )
    return current_user


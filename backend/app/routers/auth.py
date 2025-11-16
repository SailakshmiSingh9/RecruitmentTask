from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from ..database import get_db
from .. import models, schemas
from ..auth import authenticate_user, create_access_token, settings, get_password_hash

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/signup", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user account.
    
    Args:
        user: User registration data (email, username, password, role)
        db: Database session
        
    Returns:
        Created user details (excluding password)
        
    Raises:
        HTTPException: 400 if email or username already registered, 500 on server error
    """
    try:
        # Check if email already exists
        db_user = db.query(models.User).filter(models.User.email == user.email).first()
        if db_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Check if username already exists
        db_user = db.query(models.User).filter(models.User.username == user.username).first()
        if db_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )
        
        # Hash password
        # Ensure password is a string and not empty
        if not user.password or not isinstance(user.password, str):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be a non-empty string"
            )
        
        password_str = str(user.password).strip()
        if not password_str:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password cannot be empty"
            )
        
        # Hash the password - get_password_hash handles bcrypt 72-byte limit automatically
        try:
            hashed_password = get_password_hash(password_str)
        except Exception as hash_error:
            error_msg = str(hash_error)
            print(f"[ERROR] Password hashing failed: {error_msg}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error hashing password. Please try a different password."
            )
        
        # Create new user with explicit role (default to recruiter if not provided)
        user_role = user.role if user.role in ["admin", "recruiter"] else "recruiter"
        db_user = models.User(
            email=user.email,
            username=user.username,
            hashed_password=hashed_password,
            role=user_role,
            is_active=True
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        return db_user
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Rollback on any other error
        db.rollback()
        print(f"[ERROR] Signup error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating user: {str(e)}"
        )


@router.post("/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    """
    Login endpoint that accepts JSON with email and password.
    
    **Accepts JSON body only** (not form data):
    ```json
    {
      "email": "user@example.com",
      "password": "password123"
    }
    ```
    
    Args:
        user_credentials: User login credentials (email and password) as JSON body
        db: Database session
        
    Returns:
        JWT access token and token type:
        ```json
        {
          "access_token": "eyJ...",
          "token_type": "bearer"
        }
        ```
        
    Raises:
        HTTPException: 401 if credentials are invalid
    """
    # Authenticate user by email and password
    user = authenticate_user(db, user_credentials.email, user_credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token with explicit expiration
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, 
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


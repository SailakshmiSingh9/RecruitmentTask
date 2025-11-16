import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db
from app.models import User
from app.auth import get_password_hash

# Create test database (in-memory SQLite)
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    """Create a fresh database for each test"""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    """Create a test client with test database"""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def test_user_data():
    """Test user data for signup"""
    return {
        "email": "test@example.com",
        "username": "testuser",
        "password": "testpass123",
        "role": "recruiter"
    }


def test_user_signup(client, test_user_data):
    """Test user signup endpoint"""
    response = client.post("/auth/signup", json=test_user_data)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == test_user_data["email"]
    assert data["username"] == test_user_data["username"]
    assert data["role"] == test_user_data["role"]
    assert "password" not in data
    assert "hashed_password" not in data


def test_user_signup_duplicate_email(client, test_user_data):
    """Test signup with duplicate email"""
    # Create first user
    client.post("/auth/signup", json=test_user_data)
    
    # Try to create user with same email
    response = client.post("/auth/signup", json=test_user_data)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]


def test_user_signup_duplicate_username(client, test_user_data):
    """Test signup with duplicate username"""
    # Create first user
    client.post("/auth/signup", json=test_user_data)
    
    # Try to create user with same username but different email
    duplicate_data = test_user_data.copy()
    duplicate_data["email"] = "different@example.com"
    response = client.post("/auth/signup", json=duplicate_data)
    assert response.status_code == 400
    assert "already taken" in response.json()["detail"]


def test_user_login(client, test_user_data):
    """Test user login endpoint"""
    # First signup
    client.post("/auth/signup", json=test_user_data)
    
    # Then login
    login_data = {
        "email": test_user_data["email"],
        "password": test_user_data["password"]
    }
    response = client.post("/auth/login", json=login_data)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_user_login_invalid_credentials(client, test_user_data):
    """Test login with invalid credentials"""
    # Signup first
    client.post("/auth/signup", json=test_user_data)
    
    # Try login with wrong password
    login_data = {
        "email": test_user_data["email"],
        "password": "wrongpassword"
    }
    response = client.post("/auth/login", json=login_data)
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


def test_token_validation(client, test_user_data):
    """Test token validation by accessing protected endpoint"""
    # Signup and login
    client.post("/auth/signup", json=test_user_data)
    login_response = client.post("/auth/login", json={
        "email": test_user_data["email"],
        "password": test_user_data["password"]
    })
    token = login_response.json()["access_token"]
    
    # Use token to access protected endpoint
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/user/me", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user_data["email"]


def test_token_validation_invalid_token(client):
    """Test accessing protected endpoint with invalid token"""
    headers = {"Authorization": "Bearer invalid_token"}
    response = client.get("/user/me", headers=headers)
    assert response.status_code == 401


def test_get_current_user(client, test_user_data):
    """Test getting current user information"""
    # Signup and login
    client.post("/auth/signup", json=test_user_data)
    login_response = client.post("/auth/login", json={
        "email": test_user_data["email"],
        "password": test_user_data["password"]
    })
    token = login_response.json()["access_token"]
    
    # Get current user
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/user/me", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user_data["email"]
    assert data["username"] == test_user_data["username"]
    assert "password" not in data
    assert "hashed_password" not in data


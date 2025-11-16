import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from datetime import datetime, timedelta

from app.main import app
from app.database import Base, get_db
from app.models import User, Application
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
def test_user(db_session):
    """Create a test recruiter user"""
    user = User(
        email="recruiter@example.com",
        username="recruiter",
        hashed_password=get_password_hash("password123"),
        role="recruiter",
        is_active=True
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture(scope="function")
def test_application(db_session):
    """Create a test application"""
    application = Application(
        candidate_name="John Doe",
        candidate_email="john@example.com",
        resume_filename="john_resume.pdf",
        status="pending"
    )
    db_session.add(application)
    db_session.commit()
    db_session.refresh(application)
    return application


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
def auth_headers(client, test_user):
    """Get authentication headers for test user"""
    # Login to get token
    response = client.post("/auth/login", json={
        "email": test_user.email,
        "password": "password123"
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_get_applications_authorized(client, db_session, test_user, test_application, auth_headers):
    """Test getting applications list with authorization"""
    response = client.get("/api/applications", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    # Check if application is in the list
    application_ids = [app["id"] for app in data]
    assert test_application.id in application_ids


def test_get_applications_unauthorized(client):
    """Test getting applications without authorization"""
    response = client.get("/api/applications")
    assert response.status_code == 401


def test_create_application(client, db_session):
    """Test creating a new application (bonus endpoint)"""
    application_data = {
        "candidate_name": "Jane Smith",
        "candidate_email": "jane@example.com",
        "resume_filename": "jane_resume.pdf"
    }
    response = client.post("/api/applications", json=application_data)
    assert response.status_code == 201
    data = response.json()
    assert data["candidate_name"] == application_data["candidate_name"]
    assert data["candidate_email"] == application_data["candidate_email"]
    assert data["status"] == "pending"


def test_shortlist_candidate(client, db_session, test_user, test_application, auth_headers):
    """Test shortlisting a candidate"""
    shortlist_data = {"application_id": test_application.id}
    response = client.post("/api/shortlist", json=shortlist_data, headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "shortlisted"
    assert data["recruiter_id"] == test_user.id


def test_shortlist_candidate_not_found(client, db_session, test_user, auth_headers):
    """Test shortlisting non-existent application"""
    shortlist_data = {"application_id": 99999}
    response = client.post("/api/shortlist", json=shortlist_data, headers=auth_headers)
    assert response.status_code == 404
    assert "not found" in response.json()["detail"]


def test_shortlist_unauthorized(client, db_session, test_application):
    """Test shortlisting without authorization"""
    shortlist_data = {"application_id": test_application.id}
    response = client.post("/api/shortlist", json=shortlist_data)
    assert response.status_code == 401


def test_schedule_interview(client, db_session, test_user, test_application, auth_headers):
    """Test scheduling an interview"""
    interview_data = {
        "application_id": test_application.id,
        "scheduled_datetime": (datetime.utcnow() + timedelta(days=7)).isoformat(),
        "notes": "Technical interview round 1"
    }
    response = client.post("/api/schedule-interview", json=interview_data, headers=auth_headers)
    assert response.status_code == 201
    data = response.json()
    assert data["application_id"] == test_application.id
    assert data["created_by"] == test_user.id
    assert data["notes"] == interview_data["notes"]
    
    # Check that application status was updated to "interviewed"
    application_response = client.get("/api/applications", headers=auth_headers)
    applications = application_response.json()
    updated_app = next((app for app in applications if app["id"] == test_application.id), None)
    assert updated_app is not None
    assert updated_app["status"] == "interviewed"


def test_schedule_interview_application_not_found(client, db_session, test_user, auth_headers):
    """Test scheduling interview for non-existent application"""
    interview_data = {
        "application_id": 99999,
        "scheduled_datetime": (datetime.utcnow() + timedelta(days=7)).isoformat(),
        "notes": "Test interview"
    }
    response = client.post("/api/schedule-interview", json=interview_data, headers=auth_headers)
    assert response.status_code == 404
    assert "not found" in response.json()["detail"]


def test_schedule_interview_unauthorized(client, db_session, test_application):
    """Test scheduling interview without authorization"""
    interview_data = {
        "application_id": test_application.id,
        "scheduled_datetime": (datetime.utcnow() + timedelta(days=7)).isoformat(),
        "notes": "Test interview"
    }
    response = client.post("/api/schedule-interview", json=interview_data)
    assert response.status_code == 401


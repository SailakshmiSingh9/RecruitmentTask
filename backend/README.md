# Recruiter Workflow Backend API

## Overview

This is a FastAPI-based backend API for a recruitment workflow management system. It provides endpoints for user authentication, application management, and interview scheduling. The system allows recruiters to manage job applications, shortlist candidates, and schedule interviews.

## Features

- User authentication and authorization (JWT-based)
- Application management (create, list, shortlist)
- Interview scheduling
- Role-based access control (recruiter role required for most operations)
- SQLite database (easily configurable for PostgreSQL/MySQL)
- Comprehensive test suite

## Tech Stack

- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM
- **Pydantic** - Data validation using Python type annotations
- **JWT** - JSON Web Tokens for authentication
- **Passlib** - Password hashing with bcrypt
- **Pytest** - Testing framework

## Setup Instructions

### 1. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Variables Setup

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DATABASE_URL=sqlite:///./recruiter.db
```

**Important:** Generate a secure SECRET_KEY for production:
```bash
# Using OpenSSL
openssl rand -hex 32

# Or using Python
python -c "import secrets; print(secrets.token_hex(32))"
```

### 4. Initialize Database

The database will be automatically initialized when you start the server. Tables are created on first startup.

## Running the Server

### Development Mode

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs (Swagger)**: http://localhost:8000/docs
- **Alternative Docs (ReDoc)**: http://localhost:8000/redoc

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Running Tests

Run all tests:

```bash
pytest
```

Run tests with verbose output:

```bash
pytest -v
```

Run specific test file:

```bash
pytest tests/test_auth.py
pytest tests/test_applications.py
```

Run tests with coverage:

```bash
pytest --cov=app --cov-report=html
```

## API Endpoints Documentation

### Authentication Flow

1. **Signup** - Create a new user account
2. **Login** - Authenticate and receive JWT token
3. **Use Token** - Include token in Authorization header for protected endpoints

### Base URL

```
http://localhost:8000
```

---

### Authentication Endpoints

#### 1. User Signup

Create a new user account.

**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "email": "recruiter@example.com",
  "username": "recruiter1",
  "password": "securepassword123",
  "role": "recruiter"
}
```

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recruiter@example.com",
    "username": "recruiter1",
    "password": "securepassword123",
    "role": "recruiter"
  }'
```

**Example using httpx (Python):**
```python
import httpx

response = httpx.post(
    "http://localhost:8000/auth/signup",
    json={
        "email": "recruiter@example.com",
        "username": "recruiter1",
        "password": "securepassword123",
        "role": "recruiter"
    }
)
print(response.json())
```

**Response (201 Created):**
```json
{
  "id": 1,
  "email": "recruiter@example.com",
  "username": "recruiter1",
  "role": "recruiter",
  "is_active": true,
  "created_at": "2024-01-15T10:30:00"
}
```

---

#### 2. User Login

Authenticate user and receive JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "recruiter@example.com",
  "password": "securepassword123"
}
```

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recruiter@example.com",
    "password": "securepassword123"
  }'
```

**Example using httpx:**
```python
import httpx

response = httpx.post(
    "http://localhost:8000/auth/login",
    json={
        "email": "recruiter@example.com",
        "password": "securepassword123"
    }
)
token_data = response.json()
access_token = token_data["access_token"]
print(f"Token: {access_token}")
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### User Endpoints

#### 3. Get Current User

Get information about the currently authenticated user.

**Endpoint:** `GET /user/me`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example using curl:**
```bash
curl -X GET "http://localhost:8000/user/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Example using httpx:**
```python
import httpx

headers = {"Authorization": f"Bearer {access_token}"}
response = httpx.get("http://localhost:8000/user/me", headers=headers)
print(response.json())
```

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "recruiter@example.com",
  "username": "recruiter1",
  "role": "recruiter",
  "is_active": true,
  "created_at": "2024-01-15T10:30:00"
}
```

---

### Application Endpoints

#### 4. List All Applications

Get a list of all applications with interview details (requires recruiter role).

**Endpoint:** `GET /api/applications`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example using curl:**
```bash
curl -X GET "http://localhost:8000/api/applications" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Example using httpx:**
```python
import httpx

headers = {"Authorization": f"Bearer {access_token}"}
response = httpx.get("http://localhost:8000/api/applications", headers=headers)
applications = response.json()
print(applications)
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "candidate_name": "John Doe",
    "candidate_email": "john@example.com",
    "resume_filename": "john_resume.pdf",
    "status": "pending",
    "applied_at": "2024-01-15T10:00:00",
    "recruiter_id": null,
    "interviews": []
  }
]
```

---

#### 5. Create Application (Testing)

Create a new application (bonus endpoint for testing).

**Endpoint:** `POST /api/applications` (with file upload)

**Note:** This endpoint now accepts multipart/form-data with actual file upload. See "Resume Upload" section below for details.

**Request Body:**
```json
{
  "candidate_name": "Jane Smith",
  "candidate_email": "jane@example.com",
  "resume_filename": "jane_resume.pdf"
}
```

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/api/applications" \
  -H "Content-Type: application/json" \
  -d '{
    "candidate_name": "Jane Smith",
    "candidate_email": "jane@example.com",
    "resume_filename": "jane_resume.pdf"
  }'
```

**Example using httpx:**
```python
import httpx

response = httpx.post(
    "http://localhost:8000/api/applications",
    json={
        "candidate_name": "Jane Smith",
        "candidate_email": "jane@example.com",
        "resume_filename": "jane_resume.pdf"
    }
)
print(response.json())
```

**Response (201 Created):**
```json
{
  "id": 2,
  "candidate_name": "Jane Smith",
  "candidate_email": "jane@example.com",
  "resume_filename": "jane_resume.pdf",
  "status": "pending",
  "applied_at": "2024-01-15T11:00:00",
  "recruiter_id": null
}
```

---

#### 6. Shortlist Candidate

Update application status to "shortlisted" (requires recruiter role).

**Endpoint:** `POST /api/shortlist`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "application_id": 1
}
```

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/api/shortlist" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "application_id": 1
  }'
```

**Example using httpx:**
```python
import httpx

headers = {"Authorization": f"Bearer {access_token}"}
response = httpx.post(
    "http://localhost:8000/api/shortlist",
    headers=headers,
    json={"application_id": 1}
)
print(response.json())
```

**Response (200 OK):**
```json
{
  "id": 1,
  "candidate_name": "John Doe",
  "candidate_email": "john@example.com",
  "resume_filename": "john_resume.pdf",
  "status": "shortlisted",
  "applied_at": "2024-01-15T10:00:00",
  "recruiter_id": 1
}
```

---

#### 7. Schedule Interview

Create an interview record and update application status to "interviewed" (requires recruiter role).

**Endpoint:** `POST /api/schedule-interview`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "application_id": 1,
  "scheduled_datetime": "2024-01-22T14:00:00",
  "notes": "Technical interview round 1"
}
```

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/api/schedule-interview" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "application_id": 1,
    "scheduled_datetime": "2024-01-22T14:00:00",
    "notes": "Technical interview round 1"
  }'
```

**Example using httpx:**
```python
import httpx
from datetime import datetime, timedelta

headers = {"Authorization": f"Bearer {access_token}"}
scheduled_time = (datetime.utcnow() + timedelta(days=7)).isoformat()

response = httpx.post(
    "http://localhost:8000/api/schedule-interview",
    headers=headers,
    json={
        "application_id": 1,
        "scheduled_datetime": scheduled_time,
        "notes": "Technical interview round 1"
    }
)
print(response.json())
```

**Response (201 Created):**
```json
{
  "id": 1,
  "application_id": 1,
  "scheduled_datetime": "2024-01-22T14:00:00",
  "notes": "Technical interview round 1",
  "created_by": 1,
  "created_at": "2024-01-15T12:00:00"
}
```

---

#### 8. Upload Resume for Application

Upload or replace a resume file for an existing application (requires recruiter role).

**Endpoint:** `POST /api/applications/{application_id}/upload-resume`

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Request Body (multipart/form-data):**
- `file`: Resume file (PDF, DOC, or DOCX, max 5MB)

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/api/applications/1/upload-resume" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/resume.pdf"
```

**Example using httpx:**
```python
import httpx

headers = {"Authorization": f"Bearer {access_token}"}
files = {"file": open("resume.pdf", "rb")}
response = httpx.post(
    "http://localhost:8000/api/applications/1/upload-resume",
    headers=headers,
    files=files
)
print(response.json())
```

**Response (200 OK):**
```json
{
  "id": 1,
  "candidate_name": "John Doe",
  "candidate_email": "john@example.com",
  "resume_filename": "John_Doe_20240115_143022.pdf",
  "status": "pending",
  "applied_at": "2024-01-15T10:00:00",
  "recruiter_id": 1
}
```

**File Validation:**
- Allowed formats: `.pdf`, `.doc`, `.docx`
- Maximum file size: 5MB
- Invalid files return 400 Bad Request with error details

---

#### 9. Download Resume

Download the resume file for an application (requires recruiter role).

**Endpoint:** `GET /api/applications/{application_id}/resume`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Example using curl:**
```bash
curl -X GET "http://localhost:8000/api/applications/1/resume" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  --output resume.pdf
```

**Response:** Binary file (PDF, DOC, or DOCX)

**Note:** Files are also accessible via static URL: `http://localhost:8000/uploads/{filename}`

---

#### 10. Create Application with Resume Upload

Create a new application with resume file upload (requires recruiter role).

**Endpoint:** `POST /api/applications`

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Request Body (multipart/form-data):**
- `candidate_name`: Candidate's full name (string)
- `candidate_email`: Candidate's email address (string)
- `resume`: Resume file (PDF, DOC, or DOCX, max 5MB)

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/api/applications" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "candidate_name=Jane Smith" \
  -F "candidate_email=jane@example.com" \
  -F "resume=@/path/to/resume.pdf"
```

**Example using httpx:**
```python
import httpx

headers = {"Authorization": f"Bearer {access_token}"}
data = {
    "candidate_name": "Jane Smith",
    "candidate_email": "jane@example.com"
}
files = {"resume": open("resume.pdf", "rb")}
response = httpx.post(
    "http://localhost:8000/api/applications",
    headers=headers,
    data=data,
    files=files
)
print(response.json())
```

**Response (201 Created):**
```json
{
  "id": 2,
  "candidate_name": "Jane Smith",
  "candidate_email": "jane@example.com",
  "resume_filename": "Jane_Smith_20240115_143022.pdf",
  "status": "pending",
  "applied_at": "2024-01-15T14:30:22",
  "recruiter_id": 1
}
```

---

## Resume Upload System

### File Storage

- Uploaded resumes are stored in `backend/uploads/resumes/`
- Files are automatically organized with unique filenames: `{candidate_name}_{timestamp}.{ext}`
- Old files are automatically deleted when replaced

### File Validation

- **Allowed formats:** PDF (.pdf), Microsoft Word (.doc, .docx)
- **Maximum size:** 5MB
- **Security:** Filenames are sanitized to prevent path traversal attacks

### Accessing Uploaded Files

Uploaded files can be accessed via:
1. **API Download Endpoint:** `GET /api/applications/{id}/resume` (requires authentication)
2. **Static File URL:** `http://localhost:8000/uploads/{filename}` (public access in development)

### Example Workflow

1. Create application with resume upload:
   ```bash
   curl -X POST "http://localhost:8000/api/applications" \
     -H "Authorization: Bearer TOKEN" \
     -F "candidate_name=John Doe" \
     -F "candidate_email=john@example.com" \
     -F "resume=@resume.pdf"
   ```

2. Replace resume for existing application:
   ```bash
   curl -X POST "http://localhost:8000/api/applications/1/upload-resume" \
     -H "Authorization: Bearer TOKEN" \
     -F "file=@updated_resume.pdf"
   ```

3. Download resume:
   ```bash
   curl -X GET "http://localhost:8000/api/applications/1/resume" \
     -H "Authorization: Bearer TOKEN" \
     --output resume.pdf
   ```

---

## Authentication Flow Explanation

### 1. Registration Flow

```
User → POST /auth/signup → Server creates user → Returns user details (no password)
```

### 2. Login Flow

```
User → POST /auth/login → Server validates credentials → Returns JWT token
```

### 3. Protected Endpoint Access

```
Client → Request with Authorization: Bearer <token> → Server validates token → Returns data
```

### Token Usage

After login, include the token in the `Authorization` header for all protected endpoints:

```
Authorization: Bearer <your_access_token>
```

Tokens expire after the time specified in `ACCESS_TOKEN_EXPIRE_MINUTES` (default: 30 minutes). After expiration, users need to login again to get a new token.

### Error Responses

**401 Unauthorized:**
- Invalid or expired token
- Missing Authorization header
- Invalid credentials

**403 Forbidden:**
- User doesn't have required role (recruiter)

**404 Not Found:**
- Application not found
- Resource doesn't exist

**400 Bad Request:**
- Validation errors
- Duplicate email/username
- Invalid request data

---

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # Authentication utilities
│   ├── dependencies.py      # FastAPI dependencies
│   └── routers/
│       ├── __init__.py
│       ├── auth.py          # Authentication routes
│       ├── users.py         # User routes
│       └── applications.py  # Application routes
├── tests/
│   ├── __init__.py
│   ├── test_auth.py         # Authentication tests
│   └── test_applications.py # Application tests
├── requirements.txt         # Python dependencies
├── .env.example            # Environment variables template
└── README.md               # This file
```

---

## Development Notes

- The database is SQLite by default for easy development
- CORS is enabled for all origins in development (restrict in production)
- All passwords are hashed using bcrypt
- JWT tokens use HS256 algorithm
- Database tables are auto-created on startup

## License

This project is part of a recruitment task.


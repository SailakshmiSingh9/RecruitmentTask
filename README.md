# Recruiter Workflow - Full Stack Application

A modern full-stack recruitment workflow management system built with FastAPI (Python) and React (JavaScript). This application allows recruiters to manage job applications, shortlist candidates, schedule interviews, and track the entire hiring pipeline efficiently.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [Seed Data](#seed-data)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Future Enhancements](#future-enhancements)
- [License](#license)

## 🎯 Project Overview

Recruiter Workflow is a comprehensive recruitment management system designed to streamline the hiring process. The application provides recruiters with tools to:

- Manage candidate applications
- Shortlist qualified candidates
- Schedule and track interviews
- Monitor application status throughout the hiring pipeline

The system features a secure authentication system, role-based access control, and a modern, responsive user interface.

## ✨ Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication with secure token management
- Role-based access control (Recruiter and Admin roles)
- Secure password hashing with bcrypt
- Token expiration and refresh handling
- Protected API endpoints

### Application Management
- View all candidate applications with pagination
- Application status tracking (Pending, Shortlisted, Interviewed, Hired, Rejected, On-Hold)
- Resume file upload, download, and management (PDF, DOC, DOCX)
- Application filtering and search capabilities
- Detailed candidate information (name, email, position, skills, experience, location)
- Application creation with resume upload
- Shortlist candidates functionality

### Interview Scheduling
- Schedule interviews for shortlisted candidates
- Date and time selection with validation
- Interview notes and documentation
- Automatic status updates (changes to "interviewed" when scheduled)
- View interview history per application
- Interview management for recruiters

### Admin Dashboard
- View all users (recruiters and admins)
- User activity statistics (applications count, interviews count)
- Detailed user activity tracking
- Admin-only endpoints for user management

### Resume Management
- Upload resume files (PDF, DOC, DOCX) - max 5MB
- Download resume files
- Automatic file naming with timestamps
- File validation and security
- Resume replacement for existing applications

### User Interface
- Modern, responsive design with Tailwind CSS
- Mobile-friendly interface
- Real-time error handling and validation
- Loading states and user feedback
- Intuitive navigation with React Router
- Beautiful UI components with decorative elements
- Theme support

## 🛠 Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM for database operations
- **Pydantic** - Data validation using Python type annotations
- **JWT (python-jose)** - JSON Web Tokens for authentication
- **Passlib** - Password hashing with bcrypt
- **SQLite** - Lightweight database (easily configurable for PostgreSQL/MySQL)
- **Pytest** - Testing framework

### Frontend
- **React 18** - Modern UI library
- **React Router DOM** - Client-side routing
- **Vite** - Fast build tool and dev server
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework

## 📁 Project Structure

```
RecruitmentTask/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application entry point
│   │   ├── database.py          # Database configuration and connection
│   │   ├── models.py            # SQLAlchemy models (User, Application, Interview)
│   │   ├── schemas.py           # Pydantic schemas for validation
│   │   ├── auth.py              # Authentication utilities (JWT, password hashing)
│   │   ├── dependencies.py     # FastAPI dependencies (auth, roles)
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── auth.py          # Authentication routes (signup, login)
│   │       ├── users.py         # User routes (get current user)
│   │       ├── applications.py  # Application routes (CRUD, shortlist, interviews)
│   │       └── admin.py         # Admin routes (user management, statistics)
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── test_auth.py         # Authentication tests
│   │   └── test_applications.py # Application tests
│   ├── uploads/
│   │   └── resumes/             # Uploaded resume files storage
│   ├── requirements.txt        # Python dependencies
│   ├── pytest.ini              # Pytest configuration
│   ├── conftest.py             # Pytest fixtures
│   ├── seed_data.py            # Script to populate database with test data
│   ├── .env.example            # Environment variables template
│   ├── recruiter.db            # SQLite database (created automatically)
│   └── README.md               # Backend documentation
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx           # Login component
│   │   │   ├── Signup.jsx          # Signup component
│   │   │   ├── Dashboard.jsx       # Main dashboard
│   │   │   ├── AdminDashboard.jsx  # Admin dashboard
│   │   │   ├── ApplicationList.jsx # Application list view
│   │   │   ├── CreateApplication.jsx # Create application form
│   │   │   ├── NewApplicationForm.jsx # New application form
│   │   │   ├── ScheduleInterview.jsx # Interview scheduling modal
│   │   │   ├── ResumeUploadModal.jsx  # Resume upload modal
│   │   │   ├── DecorativeBlobs.jsx   # UI decorative elements
│   │   │   ├── QuoteRotator.jsx      # Quote rotator component
│   │   │   └── ThemeWrapper.jsx       # Theme wrapper
│   │   ├── services/
│   │   │   └── api.js           # API service layer (Axios configuration)
│   │   ├── App.jsx              # Main app component with routing
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── package.json            # Node.js dependencies
│   ├── vite.config.js          # Vite configuration (proxy, port)
│   ├── tailwind.config.js      # Tailwind CSS configuration
│   ├── postcss.config.js       # PostCSS configuration
│   └── index.html              # HTML entry point
│
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.9+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 16+** and **npm** - [Download Node.js](https://nodejs.org/) (npm comes with Node.js)
- **Git** - [Download Git](https://git-scm.com/downloads)

**Verify installations:**
```bash
python --version  # Should be 3.9 or higher
node --version     # Should be 16 or higher
npm --version     # Should be 8 or higher
```

## 🚀 Setup Instructions

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # Linux/Mac
   python3 -m venv venv
   source venv/bin/activate
   ```

   **Note:** You should see `(venv)` in your terminal prompt after activation.

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   **Dependencies installed:**
   - `fastapi` - Web framework
   - `uvicorn[standard]` - ASGI server
   - `sqlalchemy` - ORM
   - `python-jose[cryptography]` - JWT handling
   - `passlib[bcrypt]` - Password hashing
   - `python-multipart` - File upload support
   - `pydantic` & `pydantic-settings` - Data validation
   - `pytest` & `httpx` - Testing
   - `python-dotenv` - Environment variable management

4. **Set up environment variables:**
   
   Create a `.env` file in the `backend/` directory:
   ```bash
   # Windows (PowerShell)
   Copy-Item .env.example .env
   
   # Linux/Mac
   cp .env.example .env
   ```

   **Generate a secure SECRET_KEY:**
   ```bash
   # Windows (PowerShell)
   python -c "import secrets; print(secrets.token_hex(32))"
   
   # Linux/Mac
   python3 -c "import secrets; print(secrets.token_hex(32))"
   # Or using OpenSSL
   openssl rand -hex 32
   ```

5. **Update `.env` file:**
   ```env
   SECRET_KEY=your-generated-secret-key-here-paste-the-generated-key
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   DATABASE_URL=sqlite:///./recruiter.db
   ```

   **Important Notes:**
   - Replace `your-generated-secret-key-here` with the key generated in step 4
   - For production, use PostgreSQL or MySQL by changing `DATABASE_URL`
   - The database file (`recruiter.db`) will be created automatically on first run

6. **Create uploads directory (for resume files):**
   ```bash
   # Windows
   mkdir uploads\resumes
   
   # Linux/Mac
   mkdir -p uploads/resumes
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

   **Dependencies installed:**
   - `react` & `react-dom` - React library
   - `react-router-dom` - Routing
   - `axios` - HTTP client
   - `tailwindcss` - CSS framework
   - `vite` - Build tool and dev server

3. **Environment configuration:**
   - The frontend is configured to connect to `http://localhost:8000` by default
   - Proxy configuration is set in `vite.config.js`
   - No additional environment variables needed for development

## 🏃 Running the Application

### Start Backend Server

1. **Activate virtual environment** (if not already activated):
   ```bash
   cd backend
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   ```

2. **Run the server:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The backend API will be available at:
   - **API**: http://localhost:8000
   - **Interactive Docs (Swagger)**: http://localhost:8000/docs
   - **Alternative Docs (ReDoc)**: http://localhost:8000/redoc

### Start Frontend Development Server

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at:
   - **Frontend**: http://localhost:3000

### Access the Application

1. Open your browser and navigate to `http://localhost:3000`
2. Create a new account using the Signup page (or use seed data credentials)
3. Login with your credentials
4. Start managing applications!

**Note:** Make sure both servers are running. The frontend will show connection errors if the backend is not running.

## 🌱 Seed Data

The project includes a seed data script to populate the database with sample applications and a test recruiter account for quick testing.

### Running Seed Data

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Activate virtual environment:**
   ```bash
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   ```

3. **Run the seed script:**
   ```bash
   python seed_data.py
   ```

### Seed Data Includes

- **Test Recruiter Account:**
  - Email: `recruiter@test.com`
  - Password: `Test123!@#`
  - Role: `recruiter`

- **30 Sample Applications** with diverse data:
  - Various statuses: Pending, Shortlisted, Interviewed, Hired, Rejected, On-Hold
  - Realistic candidate information (names, emails, positions, skills, experience, locations)
  - Sample interviews for interviewed/hired candidates

### Seed Data Summary

After running the script, you'll see:
- Total applications created (30)
- Breakdown by status
- Test credentials for login

**Note:** The seed script will clear existing applications and interviews. Comment out the deletion lines in `seed_data.py` if you want to keep existing data.

## 🧪 Testing

### Backend Tests

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Activate virtual environment:**
   ```bash
   # Windows
   venv\Scripts\activate
   # Linux/Mac
   source venv/bin/activate
   ```

3. **Run all tests:**
   ```bash
   pytest
   ```

4. **Run tests with verbose output:**
   ```bash
   pytest -v
   ```

5. **Run specific test file:**
   ```bash
   pytest tests/test_auth.py
   pytest tests/test_applications.py
   ```

6. **Run tests with coverage:**
   ```bash
   pytest --cov=app --cov-report=html
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:8000
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signup` | Create new user account | No |
| POST | `/auth/login` | Authenticate and get JWT token | No |

### User Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/user/me` | Get current user information | Yes |

### Application Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/applications` | Get all applications (with pagination) | Yes (Recruiter) |
| POST | `/api/applications` | Create new application (with optional resume upload) | No (or Yes for file upload) |
| POST | `/api/shortlist` | Shortlist a candidate | Yes (Recruiter) |
| POST | `/api/schedule-interview` | Schedule an interview | Yes (Recruiter) |
| POST | `/api/applications/{id}/upload-resume` | Upload/replace resume for application | Yes (Recruiter) |
| GET | `/api/applications/{id}/resume` | Download resume file | Yes (Recruiter) |

### Admin Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/admin/users` | Get all users with statistics | Yes (Admin) |
| GET | `/admin/users/{user_id}/activities` | Get detailed user activities | Yes (Admin) |

### Authentication Flow

1. **Registration:**
   - User signs up via `POST /auth/signup`
   - Account is created with hashed password

2. **Login:**
   - User logs in via `POST /auth/login`
   - Server validates credentials
   - JWT token is returned

3. **Protected Endpoints:**
   - Include token in Authorization header: `Bearer <token>`
   - Token expires after 30 minutes (configurable)

### Example API Requests

**Signup:**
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

**Login:**
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recruiter@example.com",
    "password": "securepassword123"
  }'
```

**Get Applications (with token):**
```bash
curl -X GET "http://localhost:8000/api/applications" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### API Response Formats

**Success Response (200/201):**
```json
{
  "id": 1,
  "candidate_name": "John Doe",
  "candidate_email": "john@example.com",
  "status": "pending",
  ...
}
```

**Error Response (400/401/403/404):**
```json
{
  "detail": "Error message here"
}
```

### Complete API Documentation

For interactive API documentation with request/response examples, visit:
- **Swagger UI**: http://localhost:8000/docs (Interactive API explorer)
- **ReDoc**: http://localhost:8000/redoc (Alternative documentation format)

Both documentation interfaces are automatically generated from the FastAPI code and include:
- All available endpoints
- Request/response schemas
- Authentication requirements
- Try-it-out functionality (Swagger UI)

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Backend Issues

**Issue: ModuleNotFoundError or ImportError**
```bash
# Solution: Ensure virtual environment is activated and dependencies are installed
cd backend
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
```

**Issue: Database connection error**
```bash
# Solution: Check .env file exists and DATABASE_URL is correct
# Ensure you're in the backend directory when running
# SQLite database will be created automatically
```

**Issue: Port 8000 already in use**
```bash
# Solution: Change port or stop the process using port 8000
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
# Then update frontend vite.config.js proxy target
```

**Issue: CORS errors in browser console**
```bash
# Solution: Check backend/main.py CORS configuration
# Ensure your frontend URL is in allow_origins list
# Default ports (3000, 3001, 3002, 5173) are already included
```

#### Frontend Issues

**Issue: Cannot connect to backend API**
```bash
# Solution:
1. Verify backend is running: http://localhost:8000/docs
2. Check vite.config.js proxy configuration
3. Check browser console for specific error messages
4. Verify CORS settings in backend
```

**Issue: npm install fails**
```bash
# Solution:
1. Clear npm cache: npm cache clean --force
2. Delete node_modules and package-lock.json
3. Run npm install again
4. Check Node.js version (should be 16+)
```

**Issue: Port 3000 already in use**
```bash
# Solution: Vite will automatically use next available port
# Or specify port: npm run dev -- --port 3001
```

#### Authentication Issues

**Issue: Login fails with "Invalid credentials"**
```bash
# Solution:
1. Verify user exists in database
2. Check password is correct
3. Run seed_data.py to create test account
4. Check backend logs for detailed error
```

**Issue: Token expires too quickly**
```bash
# Solution: Update ACCESS_TOKEN_EXPIRE_MINUTES in .env file
ACCESS_TOKEN_EXPIRE_MINUTES=60  # 1 hour instead of 30 minutes
```

**Issue: "Unauthorized" errors on protected endpoints**
```bash
# Solution:
1. Verify token is included in Authorization header
2. Check token hasn't expired
3. Ensure user has required role (recruiter/admin)
4. Try logging in again to get fresh token
```

#### Database Issues

**Issue: Database locked error (SQLite)**
```bash
# Solution:
1. Close all database connections
2. Restart backend server
3. Check if another process is using the database
```

**Issue: Tables not created**
```bash
# Solution: Database tables are auto-created on first server start
# If issues persist, check database.py init_db() function
# Manually initialize: python -c "from app.database import init_db; init_db()"
```

#### File Upload Issues

**Issue: Resume upload fails**
```bash
# Solution:
1. Check uploads/resumes directory exists
2. Verify file size is under 5MB
3. Check file format (PDF, DOC, DOCX only)
4. Check backend logs for specific error
```

**Issue: Cannot download resume**
```bash
# Solution:
1. Verify file exists in uploads/resumes directory
2. Check file permissions
3. Verify application_id is correct
4. Check backend static file serving configuration
```

### Quick Diagnostic Checklist

Before reporting issues, verify:

- [ ] Python 3.9+ is installed and in PATH
- [ ] Node.js 16+ and npm are installed
- [ ] Virtual environment is activated (backend)
- [ ] All dependencies are installed (both backend and frontend)
- [ ] `.env` file exists in `backend/` directory with correct values
- [ ] Backend server is running (check http://localhost:8000/docs)
- [ ] Frontend server is running (check http://localhost:3000)
- [ ] Database file exists or will be created automatically
- [ ] `uploads/resumes/` directory exists
- [ ] No firewall blocking ports 3000 and 8000
- [ ] Browser console shows no errors
- [ ] Backend terminal shows no errors

### Getting Help

If issues persist:
1. Check backend terminal for error messages
2. Check browser console (F12) for frontend errors
3. Review server logs for detailed error information
4. Verify all configuration files are correct
5. Try restarting both servers
6. Check the [Backend README](backend/README.md) for detailed API documentation

## 🔮 Future Enhancements

- [x] Resume file upload and storage (✅ Implemented)
- [ ] Email notifications for interview scheduling
- [ ] Advanced filtering and search for applications
- [ ] Application status history tracking
- [ ] Interview feedback and rating system
- [ ] Calendar integration for interview scheduling
- [ ] Export applications to CSV/PDF
- [ ] Multi-user collaboration features
- [ ] Real-time notifications
- [ ] Advanced analytics and reporting
- [ ] Integration with job boards
- [ ] Candidate communication portal
- [ ] Interview video recording
- [ ] Automated email templates
- [ ] Role-based permissions (Admin, HR, Recruiter)

## 📄 License

This project is part of a recruitment task. All rights reserved.

---

## 🤝 Contributing

This is a recruitment task project. For questions or issues, please contact the project maintainer.

## 📞 Support

For support and questions:
- Check the [Backend README](backend/README.md) for detailed backend documentation
- Review API documentation at http://localhost:8000/docs when the server is running
- Check the code comments for implementation details

---

**Built  using FastAPI and React**


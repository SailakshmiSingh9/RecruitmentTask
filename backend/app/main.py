from fastapi import FastAPI, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
import os

# Import routers
from app.routers import auth, users, applications, admin

# Create app instance
app = FastAPI(
    title="Recruiter Workflow API",
    description="API for managing recruitment workflow",
    version="1.0.0"
)

# CORS Configuration - MUST BE IMMEDIATELY AFTER app = FastAPI()
# Allow all common development ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
    expose_headers=["*"],  # Expose all headers
    max_age=3600,  # Cache preflight requests for 1 hour
)

# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Recruiter Workflow API",
        "status": "running",
        "version": "1.0.0"
    }

# Health check
@app.get("/health")
def health():
    return {"status": "healthy"}

# Explicit OPTIONS handler for CORS preflight requests
@app.options("/{rest_of_path:path}")
async def preflight_handler(rest_of_path: str, request: Request):
    allowed_origins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:5173",
    ]
    # Get origin from request headers
    origin = request.headers.get("origin", "")
    origin_header = origin if origin in allowed_origins else allowed_origins[0]
    
    return Response(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": origin_header,
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Credentials": "true",
        }
    )

# Include routers
# Note: auth.router and users.router already have prefixes defined in their router files
# applications.router needs the /api prefix
app.include_router(auth.router, tags=["Authentication"])
app.include_router(users.router, tags=["Users"])
app.include_router(applications.router, prefix="/api", tags=["Applications"])
app.include_router(admin.router, tags=["Admin"])

# Create uploads directory if it doesn't exist (relative to backend directory)
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "resumes")
os.makedirs(UPLOAD_DIR, exist_ok=True)
print(f"[OK] Upload directory ready: {UPLOAD_DIR}")

# Mount static files for serving uploaded resumes
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Request logging middleware for debugging
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all incoming requests for debugging"""
    import time
    start_time = time.time()
    
    # Log request
    print(f"\n[REQUEST] {request.method} {request.url.path}")
    if request.query_params:
        print(f"[QUERY] {dict(request.query_params)}")
    
    # Process request
    response = await call_next(request)
    
    # Log response
    process_time = time.time() - start_time
    print(f"[RESPONSE] {response.status_code} ({process_time:.3f}s)")
    
    return response

# Startup event
@app.on_event("startup")
def startup_event():
    init_db()
    print("[OK] Database initialized")
    print("[OK] CORS enabled for localhost:3000, 3001, 3002, 5173")
    print(f"[OK] Resume uploads directory: {UPLOAD_DIR}")
    print("[OK] Request logging enabled")

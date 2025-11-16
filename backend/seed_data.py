"""
Seed data script to create sample applications and interviews for testing.
Run this script to populate the database with test data.

Usage:
    python seed_data.py
    or
    python -m seed_data
"""

import sys
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

# Add the backend directory to the path
sys.path.insert(0, '.')

from app.database import SessionLocal, init_db
from app.models import Application, Interview, User
from app.auth import get_password_hash


def create_sample_data():
    """Create comprehensive sample applications and interviews"""
    # Initialize database
    init_db()
    
    # Create database session
    db: Session = SessionLocal()
    
    try:
        # Check if test recruiter exists, create if not
        test_recruiter = db.query(User).filter(User.email == "recruiter@test.com").first()
        if not test_recruiter:
            test_recruiter = User(
                email="recruiter@test.com",
                username="testrecruiter",
                hashed_password=get_password_hash("Test123!@#"),
                role="recruiter",
                is_active=True
            )
            db.add(test_recruiter)
            db.commit()
            db.refresh(test_recruiter)
            print("[OK] Created test recruiter: recruiter@test.com / Test123!@#")
        else:
            print("[INFO] Test recruiter already exists")
        
        # Clear existing applications and interviews (optional - comment out to keep existing data)
        print("[INFO] Clearing existing applications and interviews...")
        db.query(Interview).delete()
        db.query(Application).delete()
        db.commit()
        
        # 30 realistic candidates with diverse data
        candidates_data = [
            {"name": "Sarah Chen", "email": "sarah.chen@gmail.com", "position": "Software Engineer", "phone": "+1-415-555-0123", "experience_years": 5, "skills": "Python, React, SQL, Docker", "location": "San Francisco, CA", "status": "pending"},
            {"name": "Michael Rodriguez", "email": "m.rodriguez@yahoo.com", "position": "Full Stack Developer", "phone": "+1-212-555-0145", "experience_years": 7, "skills": "JavaScript, Node.js, MongoDB, AWS", "location": "New York, NY", "status": "pending"},
            {"name": "Priya Patel", "email": "priya.patel@outlook.com", "position": "Data Analyst", "phone": "+1-512-555-0167", "experience_years": 3, "skills": "Python, SQL, Tableau, Excel", "location": "Austin, TX", "status": "pending"},
            {"name": "James Wilson", "email": "james.wilson@gmail.com", "position": "Product Manager", "phone": "+1-617-555-0189", "experience_years": 8, "skills": "Product Strategy, Agile, Analytics", "location": "Boston, MA", "status": "pending"},
            {"name": "Maria Garcia", "email": "maria.garcia@protonmail.com", "position": "UX Designer", "phone": "+1-206-555-0201", "experience_years": 4, "skills": "Figma, Adobe XD, User Research", "location": "Seattle, WA", "status": "pending"},
            {"name": "David Kim", "email": "david.kim@company.com", "position": "DevOps Engineer", "phone": "+1-312-555-0223", "experience_years": 6, "skills": "Kubernetes, Terraform, CI/CD, AWS", "location": "Chicago, IL", "status": "pending"},
            {"name": "Emily Johnson", "email": "emily.j@gmail.com", "position": "Backend Developer", "phone": "+1-415-555-0245", "experience_years": 4, "skills": "Java, Spring Boot, PostgreSQL", "location": "San Francisco, CA", "status": "pending"},
            {"name": "Robert Taylor", "email": "r.taylor@yahoo.com", "position": "Frontend Developer", "phone": "+1-212-555-0267", "experience_years": 5, "skills": "React, TypeScript, CSS, Webpack", "location": "New York, NY", "status": "pending"},
            {"name": "Lisa Anderson", "email": "lisa.anderson@outlook.com", "position": "QA Engineer", "phone": "+1-512-555-0289", "experience_years": 3, "skills": "Selenium, Jest, Test Automation", "location": "Austin, TX", "status": "pending"},
            {"name": "Christopher Lee", "email": "chris.lee@gmail.com", "position": "Software Engineer", "phone": "+1-617-555-0301", "experience_years": 6, "skills": "Python, Django, Redis, PostgreSQL", "location": "Boston, MA", "status": "pending"},
            {"name": "Amanda White", "email": "amanda.white@protonmail.com", "position": "Data Scientist", "phone": "+1-206-555-0323", "experience_years": 5, "skills": "Python, Machine Learning, TensorFlow", "location": "Seattle, WA", "status": "pending"},
            {"name": "Daniel Brown", "email": "daniel.brown@company.com", "position": "Full Stack Developer", "phone": "+1-312-555-0345", "experience_years": 7, "skills": "Vue.js, Node.js, MongoDB, GraphQL", "location": "Chicago, IL", "status": "pending"},
            {"name": "Jessica Martinez", "email": "jessica.m@gmail.com", "position": "Software Engineer", "phone": "+1-415-555-0367", "experience_years": 4, "skills": "Go, Docker, Kubernetes, Microservices", "location": "San Francisco, CA", "status": "shortlisted"},
            {"name": "Ryan Thompson", "email": "ryan.t@yahoo.com", "position": "Product Manager", "phone": "+1-212-555-0389", "experience_years": 9, "skills": "Product Management, Roadmap, Analytics", "location": "New York, NY", "status": "shortlisted"},
            {"name": "Sophie Williams", "email": "sophie.w@outlook.com", "position": "UX Designer", "phone": "+1-512-555-0401", "experience_years": 5, "skills": "Figma, Prototyping, User Testing", "location": "Austin, TX", "status": "shortlisted"},
            {"name": "Kevin Zhang", "email": "kevin.zhang@gmail.com", "position": "Backend Developer", "phone": "+1-617-555-0423", "experience_years": 6, "skills": "Python, FastAPI, PostgreSQL, Redis", "location": "Boston, MA", "status": "shortlisted"},
            {"name": "Rachel Green", "email": "rachel.green@protonmail.com", "position": "Frontend Developer", "phone": "+1-206-555-0445", "experience_years": 4, "skills": "React, Next.js, TypeScript, Tailwind", "location": "Seattle, WA", "status": "shortlisted"},
            {"name": "Thomas Moore", "email": "thomas.m@company.com", "position": "DevOps Engineer", "phone": "+1-312-555-0467", "experience_years": 8, "skills": "AWS, Docker, Kubernetes, Terraform", "location": "Chicago, IL", "status": "shortlisted"},
            {"name": "Olivia Davis", "email": "olivia.davis@gmail.com", "position": "Software Engineer", "phone": "+1-415-555-0489", "experience_years": 5, "skills": "Java, Spring, MySQL, REST APIs", "location": "San Francisco, CA", "status": "interviewed"},
            {"name": "Nathan Harris", "email": "nathan.h@yahoo.com", "position": "Full Stack Developer", "phone": "+1-212-555-0501", "experience_years": 7, "skills": "React, Node.js, MongoDB, GraphQL", "location": "New York, NY", "status": "interviewed"},
            {"name": "Isabella Clark", "email": "isabella.c@outlook.com", "position": "Data Analyst", "phone": "+1-512-555-0523", "experience_years": 4, "skills": "SQL, Python, Power BI, Excel", "location": "Austin, TX", "status": "interviewed"},
            {"name": "Alexander Lewis", "email": "alex.lewis@gmail.com", "position": "Product Manager", "phone": "+1-617-555-0545", "experience_years": 10, "skills": "Product Strategy, Roadmap, User Research", "location": "Boston, MA", "status": "interviewed"},
            {"name": "Mia Walker", "email": "mia.walker@protonmail.com", "position": "UX Designer", "phone": "+1-206-555-0567", "experience_years": 6, "skills": "Figma, Sketch, User Research, Prototyping", "location": "Seattle, WA", "status": "interviewed"},
            {"name": "Ethan Hall", "email": "ethan.hall@company.com", "position": "Software Engineer", "phone": "+1-312-555-0589", "experience_years": 5, "skills": "Python, Flask, PostgreSQL, Docker", "location": "Chicago, IL", "status": "hired"},
            {"name": "Ava Young", "email": "ava.young@gmail.com", "position": "Backend Developer", "phone": "+1-415-555-0601", "experience_years": 6, "skills": "Node.js, Express, MongoDB, Redis", "location": "San Francisco, CA", "status": "hired"},
            {"name": "Lucas King", "email": "lucas.k@yahoo.com", "position": "Full Stack Developer", "phone": "+1-212-555-0623", "experience_years": 8, "skills": "React, Node.js, PostgreSQL, AWS", "location": "New York, NY", "status": "hired"},
            {"name": "Emma Wright", "email": "emma.wright@outlook.com", "position": "Frontend Developer", "phone": "+1-512-555-0645", "experience_years": 3, "skills": "Vue.js, JavaScript, CSS, HTML", "location": "Austin, TX", "status": "rejected"},
            {"name": "Noah Scott", "email": "noah.scott@gmail.com", "position": "QA Engineer", "phone": "+1-617-555-0667", "experience_years": 2, "skills": "Manual Testing, Bug Tracking", "location": "Boston, MA", "status": "rejected"},
            {"name": "Charlotte Adams", "email": "charlotte.a@protonmail.com", "position": "Data Analyst", "phone": "+1-206-555-0689", "experience_years": 1, "skills": "Excel, Basic SQL", "location": "Seattle, WA", "status": "rejected"},
            {"name": "Benjamin Baker", "email": "ben.baker@company.com", "position": "Software Engineer", "phone": "+1-312-555-0701", "experience_years": 4, "skills": "Python, Django, PostgreSQL", "location": "Remote", "status": "on-hold"},
        ]
        
        print("[INFO] Creating 30 applications...")
        created_apps = []
        for candidate in candidates_data:
            # Random dates within last 3 months (Sept-Nov 2025)
            days_ago = random.randint(1, 90)
            applied_date = datetime.now() - timedelta(days=days_ago)
            
            # Generate resume filename
            name_parts = candidate["name"].lower().split()
            resume_filename = f"{name_parts[0]}_{name_parts[1]}_resume.pdf"
            
            app = Application(
                candidate_name=candidate["name"],
                candidate_email=candidate["email"],
                resume_filename=resume_filename,
                status=candidate["status"],
                position=candidate["position"],
                phone=candidate["phone"],
                experience_years=candidate["experience_years"],
                skills=candidate["skills"],
                location=candidate["location"],
                applied_at=applied_date,
                recruiter_id=test_recruiter.id if candidate["status"] != "pending" else None
            )
            db.add(app)
            created_apps.append((app, candidate["status"]))
        
        db.commit()
        print(f"[OK] Created {len(candidates_data)} applications")
        
        # Add sample interviews for interviewed, hired, and on-hold candidates
        print("[INFO] Creating sample interviews...")
        interview_count = 0
        for app, status in created_apps:
            if status in ["interviewed", "hired", "on-hold"]:
                db.refresh(app)
                interview_date = datetime.now() + timedelta(days=random.randint(-7, 7))
                interview = Interview(
                    application_id=app.id,
                    scheduled_datetime=interview_date,
                    notes=f"Technical interview - {app.candidate_name} showed excellent problem-solving skills",
                    created_by=test_recruiter.id
                )
                db.add(interview)
                interview_count += 1
        
        db.commit()
        print(f"[OK] Created {interview_count} interviews")
        
        # Print detailed summary
        print("\n" + "="*60)
        print("DATA SUMMARY")
        print("="*60)
        pending = db.query(Application).filter(Application.status == "pending").count()
        shortlisted = db.query(Application).filter(Application.status == "shortlisted").count()
        interviewed = db.query(Application).filter(Application.status == "interviewed").count()
        hired = db.query(Application).filter(Application.status == "hired").count()
        rejected = db.query(Application).filter(Application.status == "rejected").count()
        on_hold = db.query(Application).filter(Application.status == "on-hold").count()
        
        print(f"Pending:      {pending:>3} applications")
        print(f"Shortlisted:  {shortlisted:>3} applications")
        print(f"Interviewed:  {interviewed:>3} applications")
        print(f"Hired:        {hired:>3} applications")
        print(f"Rejected:     {rejected:>3} applications")
        print(f"On Hold:      {on_hold:>3} applications")
        print("-"*60)
        print(f"TOTAL:        {pending + shortlisted + interviewed + hired + rejected + on_hold:>3} applications")
        print("="*60)
        print(f"\n[TEST CREDENTIALS]")
        print(f"   Email: recruiter@test.com")
        print(f"   Password: Test123!@#")
        
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error creating seed data: {e}")
        import traceback
        traceback.print_exc()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("[INFO] Starting seed data creation...\n")
    create_sample_data()


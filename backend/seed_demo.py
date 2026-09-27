"""Seed optional demo users/job. Run after the database is available: python seed_demo.py"""
from sqlalchemy import select
from app.database import Base, engine, SessionLocal
from app.models import User, CandidateProfile, RecruiterProfile, Job, AssessmentQuestion
from app.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()
try:
    candidate = db.scalar(select(User).where(User.email == "candidate@demo.com"))
    if not candidate:
        candidate = User(full_name="Demo Candidate", email="candidate@demo.com", password_hash=hash_password("Candidate123!"), role="candidate")
        db.add(candidate); db.flush()
        db.add(CandidateProfile(user_id=candidate.user_id, nationality="Bahrain", education_level="Bachelor of IT", major="Information Technology", years_of_experience=2, skills="Python, SQL, React, FastAPI, Git", preferred_job_type="Full-time"))

    recruiter = db.scalar(select(User).where(User.email == "recruiter@demo.com"))
    if not recruiter:
        recruiter = User(full_name="Demo Recruiter", email="recruiter@demo.com", password_hash=hash_password("Recruiter123!"), role="recruiter")
        db.add(recruiter); db.flush()
        rp = RecruiterProfile(user_id=recruiter.user_id, company_name="Smart Tech Bahrain", company_industry="Technology", company_location="Bahrain", company_description="Demo technology company for Hire Smart.")
        db.add(rp); db.flush()
        job = Job(recruiter_id=rp.recruiter_id, job_title="Python Developer", job_description="Build and maintain modern Python web APIs and data-driven services for a growing technology team.", required_skills="Python, SQL, FastAPI, Git", education_requirement="Bachelor", experience_required=2, job_type="Full-time", location="Bahrain")
        db.add(job); db.flush()
        db.add_all([
            AssessmentQuestion(job_id=job.job_id, question_text="Describe your experience building Python APIs.", expected_keywords="Python, API, FastAPI", weight=1.0),
            AssessmentQuestion(job_id=job.job_id, question_text="How do you work with SQL databases?", expected_keywords="SQL, database", weight=1.0),
        ])
    db.commit()
    print("Demo seed complete.")
    print("Candidate: candidate@demo.com / Candidate123!")
    print("Recruiter: recruiter@demo.com / Recruiter123!")
    print("Admin: configured through .env (default admin@hiresmart.com / Admin123!)")
finally:
    db.close()

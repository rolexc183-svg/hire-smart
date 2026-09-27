from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, or_
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Job, AssessmentQuestion, User
from ..schemas import JobCreate, JobUpdate, JobOut, QuestionOut
from ..security import get_current_user, require_roles
from ..services.evaluator import education_score

router = APIRouter(tags=["Jobs"])


def _expire(job: Job):
    if job.status == "open" and job.deadline and job.deadline < date.today():
        job.status = "closed"


@router.get("/jobs", response_model=list[JobOut])
def list_jobs(
    q: str | None = None,
    job_type: str | None = None,
    location: str | None = None,
    experience: int | None = Query(default=None, ge=0, le=80),
    education: str | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    jobs = list(db.scalars(select(Job).order_by(Job.created_at.desc())).all())
    changed = False
    for j in jobs:
        old = j.status
        _expire(j)
        changed |= old != j.status
    if changed:
        db.commit()
    jobs = [j for j in jobs if j.status == "open"]
    if q:
        term = q.lower()
        jobs = [j for j in jobs if term in j.job_title.lower() or term in j.job_description.lower() or term in (j.required_skills or "").lower()]
    if job_type:
        jobs = [j for j in jobs if j.job_type.lower() == job_type.lower()]
    if location:
        jobs = [j for j in jobs if location.lower() in (j.location or "").lower()]
    if experience is not None:
        jobs = [j for j in jobs if j.experience_required <= experience]
    if education:
        jobs = [j for j in jobs if education_score(education, j.education_requirement) >= 100.0]
    return jobs


@router.get("/jobs/{job_id}", response_model=JobOut)
def get_job(job_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    _expire(job)
    db.commit()
    return job


@router.get("/jobs/{job_id}/questions", response_model=list[QuestionOut])
def get_questions(job_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job.assessment_questions


@router.post("/recruiter/jobs", response_model=JobOut, status_code=201)
def create_job(payload: JobCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    if payload.deadline and payload.deadline < date.today():
        raise HTTPException(400, "Deadline cannot be in the past")
    data = payload.model_dump(exclude={"assessment_questions"})
    job = Job(recruiter_id=user.recruiter_profile.recruiter_id, **data)
    db.add(job)
    db.flush()
    for question in payload.assessment_questions:
        db.add(AssessmentQuestion(job_id=job.job_id, **question.model_dump()))
    db.commit()
    db.refresh(job)
    return job


@router.get("/recruiter/jobs", response_model=list[JobOut])
def recruiter_jobs(db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    jobs = list(db.scalars(select(Job).where(Job.recruiter_id == user.recruiter_profile.recruiter_id).order_by(Job.created_at.desc())).all())
    changed = False
    for job in jobs:
        old = job.status
        _expire(job)
        changed |= old != job.status
    if changed:
        db.commit()
    return jobs


@router.put("/recruiter/jobs/{job_id}", response_model=JobOut)
def update_job(job_id: str, payload: JobUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    job = db.get(Job, job_id)
    if not job or job.recruiter_id != user.recruiter_profile.recruiter_id:
        raise HTTPException(404, "Job not found")
    data = payload.model_dump(exclude_unset=True)
    if "status" in data and data["status"] not in {"open", "closed", "filled"}:
        raise HTTPException(400, "Status must be open, closed, or filled")
    if data.get("deadline") and data["deadline"] < date.today():
        raise HTTPException(400, "Deadline cannot be in the past")
    for key, value in data.items():
        setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return job

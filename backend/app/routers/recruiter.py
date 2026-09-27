import json
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Job, Application, User
from ..security import require_roles

router = APIRouter(prefix="/recruiter", tags=["Recruiter"])


def _candidate_code(candidate_id: str) -> str:
    return "CAND-" + str(candidate_id).replace("-", "")[:6].upper()


@router.get("/jobs/{job_id}/ranking")
def job_ranking(job_id: str, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    job = db.get(Job, job_id)
    if not job or job.recruiter_id != user.recruiter_profile.recruiter_id:
        raise HTTPException(404, "Job not found")
    rows = []
    for app in job.applications:
        if not app.evaluation:
            continue
        rows.append({
            "application_id": app.application_id,
            "candidate_code": _candidate_code(app.candidate_id),
            "status": app.application_status,
            "candidate_profile": {
                "education_level": app.candidate.education_level,
                "major": app.candidate.major,
                "years_of_experience": app.evaluation and json.loads(app.evaluation.score_explanation or "{}").get("experience", {}).get("candidate_years", app.candidate.years_of_experience),
                "skills": app.candidate.skills,
                "preferred_job_type": app.candidate.preferred_job_type,
            },
            "overall_score": app.evaluation.overall_score,
            "ranking_position": app.evaluation.ranking_position,
            "skills_match_score": app.evaluation.skills_match_score,
            "experience_score": app.evaluation.experience_score,
            "education_score": app.evaluation.education_score,
            "assessment_score": app.evaluation.assessment_score,
            "resume_quality_score": app.evaluation.resume_quality_score,
            "score_explanation": json.loads(app.evaluation.score_explanation or "{}"),
        })
    return sorted(rows, key=lambda x: (x["ranking_position"] or 999999, -x["overall_score"]))


@router.get("/applications/{application_id}/identity")
def reveal_identity(application_id: str, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    app = db.get(Application, application_id)
    if not app or app.job.recruiter_id != user.recruiter_profile.recruiter_id:
        raise HTTPException(404, "Application not found")
    if app.application_status not in {"shortlisted", "accepted"}:
        raise HTTPException(403, "Identity is hidden until the candidate is shortlisted or accepted")
    candidate_user = app.candidate.user
    return {
        "application_id": app.application_id,
        "full_name": candidate_user.full_name,
        "email": candidate_user.email,
        "phone_number": candidate_user.phone_number,
        "nationality": app.candidate.nationality,
    }


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    jobs = user.recruiter_profile.jobs
    changed = False
    for job in jobs:
        if job.status == "open" and job.deadline and job.deadline < date.today():
            job.status = "closed"
            changed = True
    if changed:
        db.commit()
    applications = [app for job in jobs for app in job.applications]
    return {
        "total_applicants": len(applications),
        "open_jobs": sum(1 for j in jobs if j.status == "open"),
        "ai_shortlisted": sum(1 for a in applications if a.application_status == "shortlisted"),
        "accepted": sum(1 for a in applications if a.application_status == "accepted"),
        "pending": sum(1 for a in applications if a.application_status == "pending"),
        "rejected": sum(1 for a in applications if a.application_status == "rejected"),
    }

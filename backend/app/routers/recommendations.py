from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Job, AIRecommendation, Resume, User
from ..security import require_roles
from ..services.evaluator import recommendation_score

router = APIRouter(prefix="/candidate", tags=["Recommendations"])


@router.get("/recommendations")
def recommendations(db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    candidate = user.candidate_profile
    latest_resume = db.scalar(select(Resume).where(Resume.candidate_id == candidate.candidate_id).order_by(Resume.uploaded_at.desc()))
    jobs = list(db.scalars(select(Job).where(Job.status == "open")).all())
    out = []
    for job in jobs:
        if job.deadline and job.deadline < date.today():
            continue
        score, reason = recommendation_score(job, candidate, latest_resume)
        rec = db.scalar(select(AIRecommendation).where(AIRecommendation.candidate_id == candidate.candidate_id, AIRecommendation.job_id == job.job_id))
        if not rec:
            rec = AIRecommendation(candidate_id=candidate.candidate_id, job_id=job.job_id)
            db.add(rec)
        rec.match_percentage = score
        rec.recommendation_reason = reason
        out.append({"job_id": job.job_id, "job_title": job.job_title, "match_percentage": score, "reason": reason})
    db.commit()
    return sorted(out, key=lambda x: -x["match_percentage"])

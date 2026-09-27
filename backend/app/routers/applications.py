import json
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from ..models import Application, Job, Resume, AssessmentQuestion, AssessmentAnswer, User
from ..schemas import ApplicationCreate, ApplicationOut, ApplicationStatusOut, AnswerSubmission, EvaluationOut, StatusUpdate
from ..security import require_roles
from ..services.evaluator import evaluate_application
from ..services.notifications import notify

router = APIRouter(tags=["Applications"])


@router.post("/jobs/{job_id}/apply", response_model=ApplicationOut, status_code=201)
def apply(job_id: str, payload: ApplicationCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    job = db.get(Job, job_id)
    if not job or job.status != "open":
        raise HTTPException(404, "Open job not found")
    if job.deadline and job.deadline < date.today():
        job.status = "closed"
        db.commit()
        raise HTTPException(400, "This job is closed because its application deadline has passed")
    resume = None
    if payload.resume_id:
        resume = db.get(Resume, payload.resume_id)
        if not resume or resume.candidate_id != user.candidate_profile.candidate_id:
            raise HTTPException(400, "Invalid resume")
    else:
        resume = db.scalar(select(Resume).where(Resume.candidate_id == user.candidate_profile.candidate_id).order_by(Resume.uploaded_at.desc()))
    application = Application(
        candidate_id=user.candidate_profile.candidate_id,
        job_id=job.job_id,
        resume_id=resume.resume_id if resume else None,
        cover_letter=payload.cover_letter,
    )
    db.add(application)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "You have already applied for this job")
    notify(db, user.user_id, "Application submitted", f"Your application for {job.job_title} was submitted successfully.", "application_update")
    if not job.assessment_questions:
        evaluate_application(db, application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/candidate/applications", response_model=list[ApplicationOut])
def candidate_applications(db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    return list(db.scalars(select(Application).where(Application.candidate_id == user.candidate_profile.candidate_id).order_by(Application.submitted_at.desc())).all())


@router.post("/applications/{application_id}/answers", response_model=EvaluationOut)
def submit_answers(application_id: str, payload: AnswerSubmission, db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    application = db.get(Application, application_id)
    if not application or application.candidate_id != user.candidate_profile.candidate_id:
        raise HTTPException(404, "Application not found")
    if application.evaluation is not None and application.job.assessment_questions:
        raise HTTPException(409, "Assessment has already been submitted")
    if application.application_status != "pending":
        raise HTTPException(409, "Assessment is no longer open")
    valid_questions = {q.question_id: q for q in application.job.assessment_questions}
    if not valid_questions:
        result = evaluate_application(db, application)
        db.commit()
        db.refresh(result)
        return result
    submitted = {a.question_id: a.answer_text for a in payload.answers}
    if len(submitted) != len(payload.answers):
        raise HTTPException(400, "Each assessment question can be answered only once")
    unknown = set(submitted) - set(valid_questions)
    if unknown:
        raise HTTPException(400, "One or more questions do not belong to this job")
    for qid, question in valid_questions.items():
        if qid not in submitted:
            raise HTTPException(400, "All assessment questions must be answered")
        existing = db.scalar(select(AssessmentAnswer).where(AssessmentAnswer.application_id == application_id, AssessmentAnswer.question_id == qid))
        if existing:
            existing.answer_text = submitted[qid]
        else:
            db.add(AssessmentAnswer(application_id=application_id, question_id=qid, answer_text=submitted[qid]))
    db.flush()
    db.refresh(application)
    result = evaluate_application(db, application)
    db.commit()
    db.refresh(result)
    return result


@router.get("/applications/{application_id}/evaluation", response_model=EvaluationOut)
def get_evaluation(application_id: str, db: Session = Depends(get_db), user: User = Depends(require_roles("candidate", "recruiter"))):
    application = db.get(Application, application_id)
    if not application or not application.evaluation:
        raise HTTPException(404, "Evaluation not available")
    if user.role == "candidate" and application.candidate_id != user.candidate_profile.candidate_id:
        raise HTTPException(403, "Not allowed")
    if user.role == "recruiter" and application.job.recruiter_id != user.recruiter_profile.recruiter_id:
        raise HTTPException(403, "Not allowed")
    return application.evaluation


@router.patch("/recruiter/applications/{application_id}/status", response_model=ApplicationStatusOut)
def update_status(application_id: str, payload: StatusUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    allowed = {"pending", "shortlisted", "rejected", "accepted"}
    if payload.status not in allowed:
        raise HTTPException(400, f"Status must be one of: {', '.join(sorted(allowed))}")
    application = db.get(Application, application_id)
    if not application or application.job.recruiter_id != user.recruiter_profile.recruiter_id:
        raise HTTPException(404, "Application not found")
    application.application_status = payload.status
    candidate_user = application.candidate.user
    notify(db, candidate_user.user_id, "Application status updated", f"Your application for {application.job.job_title} is now {payload.status}.", "application_update")
    db.commit()
    db.refresh(application)
    return application

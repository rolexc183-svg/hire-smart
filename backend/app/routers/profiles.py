from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import CandidateProfileIn, CandidateProfileOut, RecruiterProfileIn, RecruiterProfileOut
from ..security import require_roles

router = APIRouter(tags=["Profiles"])


@router.get("/candidate/profile", response_model=CandidateProfileOut)
def get_candidate_profile(user: User = Depends(require_roles("candidate"))):
    return user.candidate_profile


@router.put("/candidate/profile", response_model=CandidateProfileOut)
def update_candidate_profile(payload: CandidateProfileIn, db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    profile = user.candidate_profile
    for key, value in payload.model_dump().items():
        setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/recruiter/profile", response_model=RecruiterProfileOut)
def get_recruiter_profile(user: User = Depends(require_roles("recruiter"))):
    return user.recruiter_profile


@router.put("/recruiter/profile", response_model=RecruiterProfileOut)
def update_recruiter_profile(payload: RecruiterProfileIn, db: Session = Depends(get_db), user: User = Depends(require_roles("recruiter"))):
    profile = user.recruiter_profile
    for key, value in payload.model_dump().items():
        setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile

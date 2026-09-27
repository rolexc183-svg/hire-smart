import os
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..config import get_settings
from ..database import get_db
from ..models import Resume, User
from ..schemas import ResumeOut
from ..security import require_roles
from ..services.resume_parser import parse_resume

router = APIRouter(prefix="/resumes", tags=["Resumes"])
settings = get_settings()


@router.get("", response_model=list[ResumeOut])
def list_resumes(db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    return list(db.scalars(select(Resume).where(Resume.candidate_id == user.candidate_profile.candidate_id).order_by(Resume.uploaded_at.desc())).all())


@router.post("/upload", response_model=ResumeOut, status_code=201)
async def upload_resume(file: UploadFile = File(...), db: Session = Depends(get_db), user: User = Depends(require_roles("candidate"))):
    ext = Path(file.filename or "").suffix.lower().lstrip(".")
    if ext not in {"pdf", "docx"}:
        raise HTTPException(400, "Only PDF and DOCX resumes are accepted")
    # Read at most one byte beyond the limit so oversized uploads cannot be
    # loaded completely into server memory before being rejected.
    content = await file.read(settings.max_upload_mb * 1024 * 1024 + 1)
    if len(content) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(400, f"File exceeds {settings.max_upload_mb} MB")
    if not content:
        raise HTTPException(400, "Resume file is empty")
    if (ext == "pdf" and not content.startswith(b"%PDF-")) or (ext == "docx" and not content.startswith(b"PK")):
        raise HTTPException(400, "File content does not match the PDF or DOCX extension")
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4()}.{ext}"
    path = upload_dir / stored_name
    path.write_bytes(content)
    try:
        parsed = parse_resume(str(path), ext)
    except Exception:
        path.unlink(missing_ok=True)
        raise HTTPException(400, "Could not read resume. Please upload a valid PDF or DOCX file")
    resume = Resume(
        candidate_id=user.candidate_profile.candidate_id,
        file_name=file.filename or stored_name,
        file_path=str(path),
        file_type=ext,
        **parsed,
    )
    db.add(resume)
    if parsed["parsed_skills"] and not user.candidate_profile.skills:
        user.candidate_profile.skills = parsed["parsed_skills"]
    if parsed["parsed_education"] and not user.candidate_profile.education_level:
        user.candidate_profile.education_level = parsed["parsed_education"]
    db.commit()
    db.refresh(resume)
    return resume

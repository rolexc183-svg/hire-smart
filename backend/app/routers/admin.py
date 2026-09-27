from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import UserOut, UserStatusUpdate
from ..security import require_roles

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserOut])
def users(db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    return list(db.scalars(select(User).order_by(User.created_at.desc())).all())


@router.patch("/users/{user_id}/status", response_model=UserOut)
def set_status(user_id: str, payload: UserStatusUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    if payload.account_status not in {"active", "inactive"}:
        raise HTTPException(400, "Status must be active or inactive")
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(404, "User not found")
    if target.role == "admin":
        raise HTTPException(400, "Admin accounts cannot be activated or deactivated from this endpoint")
    target.account_status = payload.account_status
    db.commit()
    db.refresh(target)
    return target

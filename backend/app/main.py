from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from .config import get_settings
from .database import Base, engine, SessionLocal
from .models import User
from .security import hash_password
from .routers import auth, profiles, jobs, resumes, applications, recruiter, recommendations, notifications, admin

settings = get_settings()


def seed_admin():
    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.email == settings.admin_email.lower()))
        if not user:
            db.add(User(
                full_name=settings.admin_name,
                email=settings.admin_email.lower(),
                password_hash=hash_password(settings.admin_password),
                role="admin",
                account_status="active",
            ))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    seed_admin()
    yield


app = FastAPI(title="Hire Smart API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://hire-smart-jet.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(jobs.router)
app.include_router(resumes.router)
app.include_router(applications.router)
app.include_router(recruiter.router)
app.include_router(recommendations.router)
app.include_router(notifications.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "Hire Smart API is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
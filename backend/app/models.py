import uuid
from datetime import datetime, date, timezone
from sqlalchemy import String, Text, Integer, Float, Boolean, DateTime, Date, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid
from .database import Base


def uuid_str():
    return str(uuid.uuid4())


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    user_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    full_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(Text)
    phone_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    role: Mapped[str] = mapped_column(String(20), index=True)
    account_status: Mapped[str] = mapped_column(String(20), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    candidate_profile = relationship("CandidateProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    recruiter_profile = relationship("RecruiterProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"
    candidate_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    user_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("users.user_id", ondelete="CASCADE"), unique=True)
    nationality: Mapped[str | None] = mapped_column(String(50), nullable=True)
    education_level: Mapped[str | None] = mapped_column(String(100), nullable=True)
    major: Mapped[str | None] = mapped_column(String(100), nullable=True)
    years_of_experience: Mapped[int] = mapped_column(Integer, default=0)
    skills: Mapped[str] = mapped_column(Text, default="")
    preferred_job_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="candidate_profile")
    resumes = relationship("Resume", back_populates="candidate", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="candidate", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="candidate", cascade="all, delete-orphan")


class RecruiterProfile(Base):
    __tablename__ = "recruiter_profiles"
    recruiter_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    user_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("users.user_id", ondelete="CASCADE"), unique=True)
    company_name: Mapped[str] = mapped_column(String(150), default="")
    company_industry: Mapped[str | None] = mapped_column(String(100), nullable=True)
    company_location: Mapped[str | None] = mapped_column(String(150), nullable=True)
    company_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="recruiter_profile")
    jobs = relationship("Job", back_populates="recruiter", cascade="all, delete-orphan")


class Job(Base):
    __tablename__ = "jobs"
    job_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    recruiter_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("recruiter_profiles.recruiter_id", ondelete="CASCADE"), index=True)
    job_title: Mapped[str] = mapped_column(String(150), index=True)
    job_description: Mapped[str] = mapped_column(Text)
    required_skills: Mapped[str] = mapped_column(Text, default="")
    education_requirement: Mapped[str | None] = mapped_column(String(100), nullable=True)
    experience_required: Mapped[int] = mapped_column(Integer, default=0)
    job_type: Mapped[str] = mapped_column(String(50))
    location: Mapped[str | None] = mapped_column(String(150), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="open", index=True)
    deadline: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    recruiter = relationship("RecruiterProfile", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")
    assessment_questions = relationship("AssessmentQuestion", back_populates="job", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="job", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"
    resume_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    candidate_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("candidate_profiles.candidate_id", ondelete="CASCADE"), index=True)
    file_name: Mapped[str] = mapped_column(String(150))
    file_path: Mapped[str] = mapped_column(Text)
    file_type: Mapped[str] = mapped_column(String(20))
    extracted_text: Mapped[str] = mapped_column(Text, default="")
    parsed_skills: Mapped[str] = mapped_column(Text, default="")
    parsed_education: Mapped[str] = mapped_column(Text, default="")
    parsed_experience: Mapped[str] = mapped_column(Text, default="")
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("CandidateProfile", back_populates="resumes")
    applications = relationship("Application", back_populates="resume")


class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (UniqueConstraint("candidate_id", "job_id", name="uq_candidate_job_application"),)
    application_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    candidate_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("candidate_profiles.candidate_id", ondelete="CASCADE"), index=True)
    job_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("jobs.job_id", ondelete="CASCADE"), index=True)
    resume_id: Mapped[str | None] = mapped_column(Uuid(as_uuid=False), ForeignKey("resumes.resume_id", ondelete="SET NULL"), nullable=True)
    application_status: Mapped[str] = mapped_column(String(30), default="pending", index=True)
    cover_letter: Mapped[str | None] = mapped_column(Text, nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("CandidateProfile", back_populates="applications")
    job = relationship("Job", back_populates="applications")
    resume = relationship("Resume", back_populates="applications")
    answers = relationship("AssessmentAnswer", back_populates="application", cascade="all, delete-orphan")
    evaluation = relationship("EvaluationResult", back_populates="application", uselist=False, cascade="all, delete-orphan")

    @property
    def job_title(self) -> str:
        return self.job.job_title


class AssessmentQuestion(Base):
    __tablename__ = "assessment_questions"
    question_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    job_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("jobs.job_id", ondelete="CASCADE"), index=True)
    question_text: Mapped[str] = mapped_column(Text)
    expected_keywords: Mapped[str] = mapped_column(Text, default="")
    weight: Mapped[float] = mapped_column(Float, default=1.0)

    job = relationship("Job", back_populates="assessment_questions")
    answers = relationship("AssessmentAnswer", back_populates="question")


class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"
    __table_args__ = (UniqueConstraint("application_id", "question_id", name="uq_application_question_answer"),)
    answer_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    application_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("applications.application_id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("assessment_questions.question_id", ondelete="CASCADE"), index=True)
    answer_text: Mapped[str] = mapped_column(Text)
    score: Mapped[float] = mapped_column(Float, default=0.0)

    application = relationship("Application", back_populates="answers")
    question = relationship("AssessmentQuestion", back_populates="answers")


class EvaluationResult(Base):
    __tablename__ = "evaluation_results"
    evaluation_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    application_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("applications.application_id", ondelete="CASCADE"), unique=True)
    skills_match_score: Mapped[float] = mapped_column(Float, default=0.0)
    experience_score: Mapped[float] = mapped_column(Float, default=0.0)
    education_score: Mapped[float] = mapped_column(Float, default=0.0)
    assessment_score: Mapped[float] = mapped_column(Float, default=0.0)
    resume_quality_score: Mapped[float] = mapped_column(Float, default=0.0)
    overall_score: Mapped[float] = mapped_column(Float, default=0.0, index=True)
    ranking_position: Mapped[int | None] = mapped_column(Integer, nullable=True)
    score_explanation: Mapped[str] = mapped_column(Text, default="")
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    application = relationship("Application", back_populates="evaluation")


class Notification(Base):
    __tablename__ = "notifications"
    notification_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    user_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("users.user_id", ondelete="CASCADE"), index=True)
    notification_title: Mapped[str] = mapped_column(String(150))
    notification_message: Mapped[str] = mapped_column(Text)
    notification_type: Mapped[str] = mapped_column(String(50))
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="notifications")


class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"
    __table_args__ = (UniqueConstraint("candidate_id", "job_id", name="uq_candidate_job_recommendation"),)
    recommendation_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), primary_key=True, default=uuid_str)
    candidate_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("candidate_profiles.candidate_id", ondelete="CASCADE"), index=True)
    job_id: Mapped[str] = mapped_column(Uuid(as_uuid=False), ForeignKey("jobs.job_id", ondelete="CASCADE"), index=True)
    match_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    recommendation_reason: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("CandidateProfile", back_populates="recommendations")
    job = relationship("Job", back_populates="recommendations")

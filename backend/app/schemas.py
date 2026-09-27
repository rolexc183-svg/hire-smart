from datetime import date, datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone_number: str | None = Field(default=None, max_length=20)
    role: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    user_id: str
    full_name: str
    email: EmailStr
    phone_number: str | None
    role: str
    account_status: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CandidateProfileIn(BaseModel):
    nationality: str | None = Field(default=None, max_length=50)
    education_level: str | None = Field(default=None, max_length=100)
    major: str | None = Field(default=None, max_length=100)
    years_of_experience: int = Field(default=0, ge=0, le=80)
    skills: str = Field(default="", max_length=5000)
    preferred_job_type: str | None = Field(default=None, max_length=50)


class CandidateProfileOut(CandidateProfileIn):
    model_config = ConfigDict(from_attributes=True)
    candidate_id: str
    user_id: str


class RecruiterProfileIn(BaseModel):
    company_name: str = Field(min_length=2, max_length=150)
    company_industry: str | None = Field(default=None, max_length=100)
    company_location: str | None = Field(default=None, max_length=150)
    company_description: str | None = Field(default=None, max_length=5000)


class RecruiterProfileOut(RecruiterProfileIn):
    model_config = ConfigDict(from_attributes=True)
    recruiter_id: str
    user_id: str


class QuestionIn(BaseModel):
    question_text: str = Field(min_length=4)
    expected_keywords: str = ""
    weight: float = Field(default=1.0, gt=0, le=10)


class QuestionOut(BaseModel):
    """Public assessment prompt; grading keywords are recruiter-only data."""
    model_config = ConfigDict(from_attributes=True)
    question_id: str
    question_text: str
    weight: float


class JobCreate(BaseModel):
    job_title: str = Field(min_length=2, max_length=150)
    job_description: str = Field(min_length=10, max_length=10000)
    required_skills: str = Field(default="", max_length=5000)
    education_requirement: str | None = Field(default=None, max_length=100)
    experience_required: int = Field(default=0, ge=0, le=80)
    job_type: str = Field(min_length=2, max_length=50)
    location: str | None = Field(default=None, max_length=150)
    deadline: date | None = None
    assessment_questions: list[QuestionIn] = Field(default_factory=list)


class JobUpdate(BaseModel):
    job_title: str | None = Field(default=None, min_length=2, max_length=150)
    job_description: str | None = Field(default=None, min_length=10, max_length=10000)
    required_skills: str | None = Field(default=None, max_length=5000)
    education_requirement: str | None = Field(default=None, max_length=100)
    experience_required: int | None = Field(default=None, ge=0, le=80)
    job_type: str | None = Field(default=None, min_length=2, max_length=50)
    location: str | None = Field(default=None, max_length=150)
    deadline: date | None = None
    status: str | None = None


class JobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    job_id: str
    recruiter_id: str
    job_title: str
    job_description: str
    required_skills: str
    education_requirement: str | None
    experience_required: int
    job_type: str
    location: str | None
    status: str
    deadline: date | None
    created_at: datetime


class ResumeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    resume_id: str
    file_name: str
    file_type: str
    parsed_skills: str
    parsed_education: str
    parsed_experience: str
    uploaded_at: datetime


class ApplicationCreate(BaseModel):
    resume_id: str | None = None
    cover_letter: str | None = None


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    application_id: str
    candidate_id: str
    job_id: str
    job_title: str
    resume_id: str | None
    application_status: str
    cover_letter: str | None
    submitted_at: datetime


class ApplicationStatusOut(BaseModel):
    """Recruiter status changes must not expose an applicant's private fields."""
    model_config = ConfigDict(from_attributes=True)
    application_id: str
    application_status: str


class AnswerItem(BaseModel):
    question_id: str
    answer_text: str = Field(min_length=1)


class AnswerSubmission(BaseModel):
    answers: list[AnswerItem]


class EvaluationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    evaluation_id: str
    application_id: str
    skills_match_score: float
    experience_score: float
    education_score: float
    assessment_score: float
    resume_quality_score: float
    overall_score: float
    ranking_position: int | None
    score_explanation: str
    evaluated_at: datetime


class StatusUpdate(BaseModel):
    status: str


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    notification_id: str
    notification_title: str
    notification_message: str
    notification_type: str
    is_read: bool
    created_at: datetime


class UserStatusUpdate(BaseModel):
    account_status: str

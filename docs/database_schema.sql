-- Hire Smart PostgreSQL reference schema.
-- SQLAlchemy creates these tables automatically; this file documents the physical design.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone_number VARCHAR(20),
  role VARCHAR(20) NOT NULL CHECK (role IN ('candidate','recruiter','admin')),
  account_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','inactive')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidate_profiles (
  candidate_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  nationality VARCHAR(50), education_level VARCHAR(100), major VARCHAR(100),
  years_of_experience INTEGER NOT NULL DEFAULT 0 CHECK (years_of_experience >= 0),
  skills TEXT NOT NULL DEFAULT '', preferred_job_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recruiter_profiles (
  recruiter_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  company_name VARCHAR(150) NOT NULL, company_industry VARCHAR(100),
  company_location VARCHAR(150), company_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS jobs (
  job_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id UUID NOT NULL REFERENCES recruiter_profiles(recruiter_id) ON DELETE CASCADE,
  job_title VARCHAR(150) NOT NULL, job_description TEXT NOT NULL, required_skills TEXT NOT NULL DEFAULT '',
  education_requirement VARCHAR(100), experience_required INTEGER NOT NULL DEFAULT 0,
  job_type VARCHAR(50) NOT NULL, location VARCHAR(150), status VARCHAR(20) NOT NULL DEFAULT 'open',
  deadline DATE, created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resumes (
  resume_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidate_profiles(candidate_id) ON DELETE CASCADE,
  file_name VARCHAR(150) NOT NULL, file_path TEXT NOT NULL, file_type VARCHAR(20) NOT NULL,
  extracted_text TEXT NOT NULL DEFAULT '', parsed_skills TEXT NOT NULL DEFAULT '',
  parsed_education TEXT NOT NULL DEFAULT '', parsed_experience TEXT NOT NULL DEFAULT '',
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS applications (
  application_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidate_profiles(candidate_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
  resume_id UUID REFERENCES resumes(resume_id) ON DELETE SET NULL,
  application_status VARCHAR(30) NOT NULL DEFAULT 'pending', cover_letter TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(candidate_id, job_id)
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
  question_text TEXT NOT NULL, expected_keywords TEXT NOT NULL DEFAULT '', weight DOUBLE PRECISION NOT NULL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS assessment_answers (
  answer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(application_id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(question_id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL, score DOUBLE PRECISION NOT NULL DEFAULT 0,
  UNIQUE(application_id, question_id)
);

CREATE TABLE IF NOT EXISTS evaluation_results (
  evaluation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID UNIQUE NOT NULL REFERENCES applications(application_id) ON DELETE CASCADE,
  skills_match_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  experience_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  education_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  assessment_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  resume_quality_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  overall_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  ranking_position INTEGER,
  score_explanation TEXT NOT NULL DEFAULT '',
  evaluated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  notification_title VARCHAR(150) NOT NULL, notification_message TEXT NOT NULL,
  notification_type VARCHAR(50) NOT NULL, is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_recommendations (
  recommendation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidate_profiles(candidate_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
  match_percentage DOUBLE PRECISION NOT NULL DEFAULT 0,
  recommendation_reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(candidate_id, job_id)
);

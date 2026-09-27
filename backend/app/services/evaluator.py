import json
import re
from datetime import date
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from ..models import Application, EvaluationResult, AssessmentAnswer, Job

EDU_RANK = {
    "high school": 1, "secondary": 1,
    "diploma": 2,
    "associate": 2,
    "bachelor": 3, "bsc": 3, "ba": 3,
    "master": 4, "msc": 4, "mba": 4,
    "phd": 5, "doctorate": 5,
}


def split_skills(value: str | None) -> list[str]:
    if not value:
        return []
    parts = re.split(r"[,;\n|/]", value.lower())
    return sorted({re.sub(r"\s+", " ", p).strip() for p in parts if p.strip()})


def _tfidf_similarity(a: str, b: str) -> float:
    if not a.strip() or not b.strip():
        return 0.0
    try:
        matrix = TfidfVectorizer(ngram_range=(1, 2)).fit_transform([a, b])
        return float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0] * 100)
    except ValueError:
        return 0.0


def skill_score(required: str, candidate: str, resume_text: str = "") -> tuple[float, list[str], list[str], float]:
    req = split_skills(required)
    cand = split_skills(candidate)
    if not req:
        return 100.0, [], [], 100.0
    # Do not match short substrings inside unrelated skill names, e.g. "sql"
    # in "nosql" or "go" in "django". Extracted CV skills are structured
    # phrases and can be compared as complete values.
    matched = [s for s in req if s in cand or s in split_skills(resume_text)]
    missing = [s for s in req if s not in matched]
    exact = len(matched) / len(req) * 100
    similarity = _tfidf_similarity(" ".join(req), " ".join(cand) + " " + resume_text)
    score = min(100.0, exact * 0.85 + similarity * 0.15)
    return round(score, 2), matched, missing, round(similarity, 2)


def experience_score(candidate_years: int, required_years: int) -> float:
    if required_years <= 0:
        return 100.0
    return round(min(candidate_years / required_years, 1.0) * 100, 2)


def parsed_experience_years(value: str | None) -> int:
    match = re.search(r"(\d{1,2})", value or "")
    return int(match.group(1)) if match else 0


def effective_experience(profile_years: int, parsed_value: str | None) -> int:
    return profile_years if profile_years > 0 else parsed_experience_years(parsed_value)


def _edu_rank(value: str | None) -> int:
    low = (value or "").lower()
    for key, rank in sorted(EDU_RANK.items(), key=lambda kv: len(kv[0]), reverse=True):
        if re.search(r"(?<!\w)" + re.escape(key) + r"(?!\w)", low):
            return rank
    return 0


def education_score(candidate_level: str | None, requirement: str | None) -> float:
    if not requirement:
        return 100.0
    req = _edu_rank(requirement)
    cand = _edu_rank(candidate_level)
    if req == 0:
        return 100.0 if requirement.lower() in (candidate_level or "").lower() else 50.0
    if cand >= req:
        return 100.0
    if cand == req - 1:
        return 60.0
    return 25.0


def resume_quality(text: str) -> float:
    if not text.strip():
        return 0.0
    low = text.lower()
    checks = [
        len(text) >= 300,
        any(k in low for k in ["skills", "technical skills", "competencies"]),
        any(k in low for k in ["education", "university", "bachelor", "master", "diploma"]),
        any(k in low for k in ["experience", "employment", "work history", "internship"]),
        any(k in low for k in ["summary", "profile", "project", "projects", "certification", "achievement"]),
    ]
    return float(sum(checks) * 20)


def answer_score(answer: str, expected_keywords: str) -> float:
    keywords = split_skills(expected_keywords)
    if not keywords:
        length = len(answer.split())
        return 100.0 if length >= 40 else 75.0 if length >= 20 else 50.0 if length >= 8 else 25.0
    low = answer.lower()
    hits = sum(1 for k in keywords if re.search(r"(?<!\w)" + re.escape(k) + r"(?!\w)", low))
    keyword_part = hits / len(keywords) * 80
    length_bonus = min(len(answer.split()) / 40, 1.0) * 20
    return round(min(100.0, keyword_part + length_bonus), 2)


def assessment_score(application: Application) -> float:
    questions = application.job.assessment_questions
    if not questions:
        return 50.0  # neutral and identical for all candidates when no assessment is configured
    answers = {a.question_id: a for a in application.answers}
    weighted = 0.0
    total_weight = 0.0
    for q in questions:
        a = answers.get(q.question_id)
        score = answer_score(a.answer_text, q.expected_keywords) if a else 0.0
        if a:
            a.score = score
        weighted += score * q.weight
        total_weight += q.weight
    return round(weighted / total_weight if total_weight else 0.0, 2)


def evaluate_application(db: Session, application: Application) -> EvaluationResult:
    candidate = application.candidate
    job = application.job
    resume = application.resume
    resume_text = resume.extracted_text if resume else ""
    parsed_skills = resume.parsed_skills if resume else ""
    candidate_skills = candidate.skills or parsed_skills
    # Ranking deliberately uses job-relevant structured fields only. Raw identity text from the CV
    # is not used for skill matching, which keeps name/nationality/email out of the score.
    skills, matched, missing, tfidf = skill_score(job.required_skills, candidate_skills, parsed_skills)
    candidate_years = effective_experience(candidate.years_of_experience, resume.parsed_experience if resume else "")
    exp = experience_score(candidate_years, job.experience_required)
    candidate_education = candidate.education_level or (resume.parsed_education if resume else "")
    edu = education_score(candidate_education, job.education_requirement)
    assess = assessment_score(application)
    quality = resume_quality(resume_text)
    overall = round(skills * 0.40 + exp * 0.25 + edu * 0.15 + assess * 0.15 + quality * 0.05, 2)

    explanation = {
        "formula": "skills 40% + experience 25% + education 15% + assessment 15% + resume quality 5%",
        "skills": {"score": skills, "matched": matched, "missing": missing, "text_similarity": tfidf},
        "experience": {"score": exp, "candidate_years": candidate_years, "required_years": job.experience_required},
        "education": {"score": edu, "candidate": candidate_education, "required": job.education_requirement},
        "assessment": {"score": assess, "note": "50 is a neutral baseline only when the recruiter configured no assessment questions" if not job.assessment_questions else "weighted question score"},
        "resume_quality": {"score": quality},
        "overall": overall,
    }

    result = application.evaluation
    if not result:
        result = EvaluationResult(application_id=application.application_id)
        application.evaluation = result
        db.add(result)
    result.skills_match_score = skills
    result.experience_score = exp
    result.education_score = edu
    result.assessment_score = assess
    result.resume_quality_score = quality
    result.overall_score = overall
    result.score_explanation = json.dumps(explanation, ensure_ascii=False)
    db.flush()
    update_rankings(db, job)
    return result


def update_rankings(db: Session, job: Job):
    evaluated = [a.evaluation for a in job.applications if a.evaluation is not None]
    evaluated.sort(key=lambda e: (-e.overall_score, str(e.evaluation_id)))
    for idx, ev in enumerate(evaluated, start=1):
        ev.ranking_position = idx


def recommendation_score(job: Job, candidate, resume=None) -> tuple[float, str]:
    parsed_skills = resume.parsed_skills if resume else ""
    candidate_skills = candidate.skills or parsed_skills
    skills, matched, missing, _ = skill_score(job.required_skills, candidate_skills, parsed_skills)
    years = effective_experience(candidate.years_of_experience, resume.parsed_experience if resume else "")
    exp = experience_score(years, job.experience_required)
    education = candidate.education_level or (resume.parsed_education if resume else "")
    edu = education_score(education, job.education_requirement)
    score = round(skills * 0.50 + exp * 0.3125 + edu * 0.1875, 2)
    reason = f"Skills {skills:.0f}%, experience {exp:.0f}%, education {edu:.0f}%. Matched: {', '.join(matched) or 'n/a'}"
    return score, reason

# Hire Smart

**AI-Powered Smart Remote Recruitment Platform**

This implementation follows the project design: React frontend, FastAPI backend, PostgreSQL production database, spaCy-based CV phrase extraction, scikit-learn similarity support, explainable weighted evaluation, anonymized first-stage screening, candidate ranking, job recommendations, notifications, and role-based dashboards.

## Implemented features

### Candidate
- Register and securely sign in.
- Maintain education, experience, skills, nationality, major, and job-type preferences.
- Upload **PDF or DOCX** CVs (5 MB default limit).
- Extract CV text, skills, education, and experience.
- Search and filter open jobs by text, job type, experience, and education.
- View AI match percentages in job search and recommendations.
- Apply once per job with a selected resume and optional cover letter.
- Complete job assessment questions.
- Receive an explainable AI evaluation using the report formula:
  - Skills match: **40%**
  - Experience: **25%**
  - Education: **15%**
  - Assessment answers: **15%**
  - Resume quality: **5%**
- Receive persisted job recommendations.
- Track application status and notifications.

### Recruiter
- Maintain company profile.
- Create jobs with requirements and assessment questions.
- Close, reopen, or mark jobs as filled.
- View recruiter dashboard statistics.
- View ranked candidates with component scores, score explanation, and an anonymous job-relevant qualification summary.
- During initial review, candidates appear only as codes such as `CAND-A1B2C3`.
- Candidate identity stays blocked until status becomes **shortlisted** or **accepted**.
- Change application status to pending, shortlisted, accepted, or rejected.

### Admin
- Secure admin role.
- View users.
- Activate/deactivate non-admin accounts.

### Security / privacy
- Argon2 password hashing.
- JWT authentication.
- Role-based endpoint protection.
- Uploaded-file extension and size validation.
- Unique email addresses.
- Duplicate applications blocked at database level.
- Sensitive candidate identity excluded from initial recruiter ranking responses.
- Secrets configured through environment variables.

## Important design clarification

The report's final evaluation formula includes **Assessment Answers = 15%**, while the original database table shown in the report does not contain an `assessment_score` field or assessment-question/answer tables. The implementation adds:

- `assessment_questions`
- `assessment_answers`
- `evaluation_results.assessment_score`

This makes the implementation internally consistent with the formula described in the report.

If a recruiter intentionally creates a job with no assessment questions, the prototype uses a neutral assessment score of **50/100** for every candidate so that no candidate gains a relative ranking advantage from the missing assessment. For the final university demo, it is better to create jobs with assessment questions.

## Project structure

```text
hire-smart/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── routers/
│   │   └── services/
│   ├── tests/
│   ├── seed_demo.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── Dockerfile
├── docs/
│   ├── database_schema.sql
│   └── TEST_REPORT.md
├── docker-compose.yml
└── README.md
```

# Recommended setup on Windows

Install these first:

1. **Python 3.12 or 3.13**
2. **Node.js 20+ / 22**
3. **PostgreSQL 16+** and optionally **pgAdmin 4**
4. **Visual Studio Code**
5. **Git**

Docker Desktop is optional; if you use Docker, PostgreSQL and the whole project can be started from `docker-compose.yml`.

## Option A — Official project run with PostgreSQL

### 1. Create the database

In pgAdmin or PostgreSQL:

```sql
CREATE USER hiresmart WITH PASSWORD 'hiresmart_password';
CREATE DATABASE hire_smart_db OWNER hiresmart;
```

### 2. Backend

Open a terminal in `hire-smart/backend`:

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
```

The default `.env.example` points to:

```text
postgresql+psycopg://hiresmart:hiresmart_password@localhost:5432/hire_smart_db
```

**Before a real deployment**, change `JWT_SECRET` and `ADMIN_PASSWORD` in `.env`.

Start the API:

```powershell
uvicorn app.main:app --reload
```

Verify:

- API: `http://localhost:8000`
- Swagger API documentation: `http://localhost:8000/docs`
- Health: `http://localhost:8000/health`

### 3. Optional demo data

With the backend environment activated:

```powershell
python seed_demo.py
```

Demo accounts:

```text
Candidate: candidate@demo.com / Candidate123!
Recruiter: recruiter@demo.com / Recruiter123!
Admin: admin@hiresmart.com / Admin123!   (unless changed in .env)
```

### 4. Frontend

Open another terminal in `hire-smart/frontend`:

```powershell
npm install
copy .env.example .env
npm run dev
```

Open:

```text
http://localhost:5173
```

## Option B — Docker Compose

After installing Docker Desktop, from the project root:

```powershell
docker compose up --build
```

Then open:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:8000
Swagger:  http://localhost:8000/docs
```

For a university demo, change the default secrets in `docker-compose.yml` before using real personal data.

## Automated tests

The backend test suite is intentionally isolated from PostgreSQL and uses a temporary SQLite database so tests are fast and repeatable.

```powershell
cd backend
pytest -q
```

Coverage:

```powershell
pytest --cov=app --cov-report=term-missing -q
```

After the final review: **19 passed, 92% statement coverage**. See `docs/TEST_REPORT.md`.

## AI/NLP implementation

### CV parsing

- PDF text extraction: **PyMuPDF**
- DOCX text extraction: **python-docx**
- NLP phrase matching/tokenization: **spaCy**
- Extracted fields: common skills, education term, and years-of-experience phrase.

The parser is deliberately transparent and suitable for a final-year prototype. It does not pretend to infer protected attributes or personality.

### Candidate evaluation

`backend/app/services/evaluator.py` calculates the five report criteria and generates a JSON explanation. Skills use explicit required-skill matching with a small TF-IDF similarity component from **scikit-learn**. Only job-relevant structured skill data is used for ranking; name, nationality, phone, and email are not ranking inputs. This keeps the result reproducible, explainable, and aligned with the project anonymization goal.

### Recommendations

Job recommendations use candidate skills, experience, and education only. Assessment is excluded because a candidate has not necessarily applied to that job yet. The original 40/25/15 weights are normalized across those three criteria for recommendations.

## Final demo flow

A strong demonstration sequence is:

1. Sign in as recruiter.
2. Complete company profile.
3. Post **Python Developer** with required skills and 2 assessment questions.
4. Sign in as candidate.
5. Complete candidate profile.
6. Upload PDF/DOCX CV and show parsed fields.
7. Search for the job and apply.
8. Complete assessment.
9. Return to recruiter account.
10. Open candidate ranking and show `CAND-xxxxxx`, overall score, five component scores, and explanation.
11. Attempt **Reveal identity** before shortlisting — the backend blocks it.
12. Shortlist the candidate.
13. Reveal identity after shortlisting.
14. Return to candidate account and show the shortlist notification.
15. Show AI job recommendations.

## Submission checklist

- Change demo secrets if any real data is used.
- Run `pytest -q` and save a screenshot of passing tests.
- Run `npm run build` on the project laptop.
- Test with the actual PostgreSQL database.
- Test PDF and DOCX upload.
- Create at least three candidate accounts for a meaningful ranking screenshot.
- Capture screenshots from the real application for the Implementation and Testing sections of the report.
- Update the report database section to include assessment tables/score if the final implementation is used as provided.
- Do not claim that the prototype is an autonomous hiring decision-maker; the score is decision support for the recruiter.

## Notes for deployment

This is a final-year project prototype. Before production use, add object storage for CVs, antivirus/malware scanning, database migrations with Alembic, password-reset/email verification, rate limiting, audit logging, stronger consent/retention controls, monitoring, and a formal fairness/validation study using an appropriate dataset.


## Final reviewed source archive

The source package excludes uploaded Windows `node_modules`, old `dist` artifacts, duplicate `copy` files, and `.env` secrets. `npm install` is required in `frontend` before running Vite. See `docs/FINAL_REVIEW_AR.md` and `docs/TEST_REPORT.md` for changes and validation limits.

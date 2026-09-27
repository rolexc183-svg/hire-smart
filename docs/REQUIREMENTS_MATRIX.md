# Hire Smart — Requirements Traceability Matrix

This matrix maps the report's functional requirements to the implementation.

| ID | Report requirement | Implementation |
|---|---|---|
| FR1 | User Registration | `POST /auth/register`, candidate/recruiter account creation |
| FR2 | User Login | `POST /auth/login`, JWT authentication, Argon2 password hashing |
| FR3 | Job Posting | Recruiter job create/update/manage endpoints and React job form |
| FR4 | Job Application | Candidate application endpoint, duplicate prevention, application tracking |
| FR5 | Resume Upload | PDF/DOCX upload with size/type validation and persistent resume records |
| FR6 | AI Evaluation | Explainable five-factor evaluator in `services/evaluator.py` |
| FR7 | Candidate Ranking | Per-job ranking positions updated after evaluation; recruiter ranking screen |
| FR8 | Anonymization | Recruiter sees `CAND-xxxxxx`; ranking uses job-relevant structured qualifications only; identity endpoint is blocked before shortlist/accept |
| FR9 | Notification System | Application submission/status notifications and read-state tracking |
| FR10 | Dashboard | Candidate, recruiter, and admin dashboards |
| FR11 | Job Matching | Candidate recommendation endpoint, persisted `ai_recommendations`, match percentages in candidate job search, and filters by job type/experience/education |
| FR12 | Data Management | SQLAlchemy relational model with PostgreSQL production configuration |
| FR13 | CV Parsing | PyMuPDF/python-docx text extraction + spaCy skill phrase extraction |
| FR14 | AI Score Explanation | JSON explanation containing formula, component scores, matches/missing skills, requirements, and overall score |

## Non-functional coverage

| ID | Requirement | Implementation note |
|---|---|---|
| NFR1 | Performance | Indexed key lookup fields, compact API payloads, deterministic local scoring |
| NFR2 | Security | Argon2, JWT, RBAC, input validation, secret environment variables |
| NFR3 | Usability | Responsive React UI, role-specific navigation, status indicators |
| NFR4 | Scalability | Stateless FastAPI design and PostgreSQL production target; prototype file storage remains local |
| NFR5 | Reliability | Database constraints, validation, error responses, automated tests |
| NFR6 | Availability | Docker deployment configuration provided; production HA is outside prototype scope |
| NFR7 | Maintainability | Routers/services/models separated by responsibility, test suite, README |
| NFR8 | Privacy | First-stage identity masking and role-based data access |
| NFR9 | Explainability | Five component scores plus machine-readable and UI-visible explanation |

## Report-to-implementation clarifications

The report formula includes **Assessment Answers = 15%**, but the displayed database design does not define an assessment score or tables for assessment questions/answers. The implementation therefore adds `assessment_questions`, `assessment_answers`, and `evaluation_results.assessment_score` so the implemented database can actually support the report formula.

The report also mentions candidate-information verification and automatic profile distribution to companies in the problem/solution narrative, but it does not define concrete functional requirements, database entities, verification data sources, or a workflow for those features. They are therefore not fabricated in this prototype. If the supervisor requires either feature, it should first be specified and then added consistently to the report and implementation.

Old/filled jobs are **closed or marked filled rather than physically deleted**. This preserves applications and evaluation history while keeping unavailable jobs out of candidate search results.

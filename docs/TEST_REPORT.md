# Hire Smart — Final review and verification

Review date: 23 September 2026. This document describes what was actually checked in the reviewed source archive, not a deployment guarantee.

## Backend automated tests

From `backend`, run:

```text
pytest --cov=app --cov-report=term-missing -q
```

**Latest result: 19 passed; 92% statement coverage.** The output is saved in `TEST_RESULTS.txt`.

The suite covers registration/login and role guards, candidate/recruiter workflow, job search/filtering, PDF/DOCX upload and CV parsing, duplicate applications, weighted assessment and ranking, hidden identity before shortlisting, notifications, recommendations, and admin permissions. Additional tests cover removal of candidate-visible grading keywords, protection against repeat assessment submissions, malformed or empty file rejection, whole-skill matching, privacy of recruiter status responses, and DOCX tables.

`python -m compileall -q backend/app` completed successfully.

## Frontend source and layout checks

All **25 JavaScript/JSX source files** parsed with the installed Babel parser without syntax errors. Every relative import resolved. The full source CSS parsed with PostCSS.

The optional `qa/layout_check.py` verified **20 representative visual cases**: landing and dashboard markup at 320, 390, 768, 1024 and 1440 pixels, in LTR and RTL modes. All 20 cases passed checks for unexpected full-page horizontal overflow. The test uses representative page markup and real project CSS; **it is not an end-to-end functional browser test of all React pages**.

The uploaded `node_modules` contained **Windows-native Rollup/esbuild binaries**, which cannot be used to build on this Linux review host. Installing Linux-native packages was blocked by unavailable npm network access. As a result, **a new production frontend build was not verified here**. The outdated `dist` and Windows `node_modules` directories from the upload are deliberately excluded from the source archive. Run `npm install`, then `npm run build` and inspect the live pages on the Windows project laptop before submission.

## Live service / database checks

The backend `/health` endpoint responded `200` using a local SQLite test database. The automated suite also uses SQLite. **PostgreSQL, Docker Compose, and full real-account browser workflows were not validated in this review environment.** Test them on the intended machine before a final demonstration.

## Security and deployment scope

Anonymization is a first-stage workflow restriction, not a verified fairness guarantee. Do not enter real applicant information into demo accounts, and do not deploy with the sample admin password, JWT secret or database password. Production hardening and a formal fairness validation study remain outside the scope of this university prototype.

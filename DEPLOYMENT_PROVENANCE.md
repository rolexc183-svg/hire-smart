# Hire Smart — deployment provenance

Verification date: 2026-12-08.

This branch is a submission-source reconciliation branch, not a production deployment branch. Frontend source reconciliation is pending until all 32 deployed file hashes are verified. Do not treat this branch as a complete frontend snapshot yet.

## Backend

- Render service: https://hire-smart-s0bv.onrender.com
- Live commit: `0359de1d7e3565e9471411dcc701252cfbf4a7f6`.
- GitHub base: `3ee92f20d9261d58becf713b7b1aa876693f17c5`.
- GitHub compare reports changes only in frontend files; no backend changes between these commits.
- Render uses its free service plan. The source defaults to SQLite; no PostgreSQL instance was found in the connected Render workspace. Database persistence across restarts must not be assumed.

## Frontend

- Public URL: https://hire-smart-jet.vercel.app
- Vercel deployment: `dpl_FypeZeLqNPXZNiP6GU2qz3ri8qFz`.
- The deployed source tree contains 32 frontend files. The project archive matches 30 of them by raw SHA-1; the deployment configuration was recovered separately. The stylesheet still needs exact recovery.

The live browser screenshots and locally executed backend checks are separate evidence sets. Do not represent the local checks as production browser tests.

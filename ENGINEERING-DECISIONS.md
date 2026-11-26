# Engineering Decisions

## 1. Keep the existing product and progressively enhance it

The Task 1 visual design, cards, search, filters, and dialogs are retained. The application flow was changed from browser-only demo storage to a same-origin API request. This preserves the work already completed while making the server the source of truth.

## 2. Same-origin deployment

Express serves the static frontend and `/api` routes from one origin. This reduces deployment complexity and avoids an unnecessary CORS policy for this student-sized application.

## 3. SQLite for a small capstone

SQLite is easy to run locally and keeps setup beginner-friendly. Prepared statements protect database operations from SQL injection. A unique database constraint prevents duplicate applications even if two requests arrive close together. For a multi-instance production service, use a managed database such as PostgreSQL rather than a local SQLite file.

## 4. Validate at the trust boundary

Browser validation improves feedback, but it is not trusted. The API validates again with Zod. The server also checks that the internship exists and is accepting applications before inserting a record.

## 5. Privacy-aware operational logging

Each request receives a random request ID. The request log records method, path, status, and duration only. It does not record query values, request bodies, applicant name, email, or portfolio URL. Application-created events include only generated application ID and internship ID. Unexpected errors are logged using error name/code rather than raw messages that could contain sensitive data.

## 6. Health and graceful shutdown

`/health` performs a lightweight `SELECT 1` against SQLite and returns 503 when the database cannot be reached. SIGINT/SIGTERM handlers stop accepting new connections and close the database.

## 7. Rate limiting and response hardening

Helmet sets common security headers. A general API limiter reduces broad abuse; a stricter application limiter limits repeated submission attempts. JSON request bodies are capped at 20 KB. Static assets use ETags and production cache headers.

## 8. Known limitations and next steps

- No user accounts or authentication: this is a public demo application form, not a private student portal.
- SQLite persistence depends on a durable writable disk. For horizontal scaling, move to managed PostgreSQL.
- In-memory rate limiting is suitable for a single instance; use a shared store if deploying multiple instances.
- Add automated browser-level tests and a CI workflow as a future improvement.
- Accessibility, mobile overflow, and Lighthouse scores require manual verification on the actual deployment and must be recorded in `QA-REPORT.md`.

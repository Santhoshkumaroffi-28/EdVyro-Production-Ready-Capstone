# InternBoard — Production-Ready Full-Stack Capstone

A responsive student internship portal built across the EdVyro Full Stack Development milestones. The original Task 1 InternBoard experience is retained and connected to the Task 2/3 Express + SQLite API. This capstone adds operational logging, a database-aware health check, deployment guidance, engineering decisions, and a practical QA plan.

> **Project status:** Capstone implementation package prepared. Run the commands and complete the manual QA/deployment evidence in this README before describing the app as production-deployed. No hosted URL or real-device audit is claimed here.

## Product journey

1. A student opens the portal and sees internship cards loaded from the API.
2. They search by keyword and filter by domain or work mode.
3. They open an internship details dialog and review skills, location, and openings.
4. They submit an application with browser-side validation.
5. The API repeats validation, checks that applications are open, prevents duplicate submissions, and persists the application in SQLite.
6. The UI reports success or a recoverable error.

## Features

- Retained responsive InternBoard design, hero section, opportunity cards, details and application dialogs.
- API-backed listings with loading, empty, error, and retry states.
- Search, domain filter, work-mode filter, and clear-filters action.
- Accessible landmarks, skip link, labelled controls, visible focus, live status messaging, and native dialogs.
- Client-side and server-side validation for name, email, and optional HTTPS portfolio URL.
- SQLite persistence and a uniqueness constraint for duplicate application prevention.
- Helmet security headers, JSON body size limit, general API rate limit, and stricter application rate limit.
- Parameterized SQL statements; applicant PII and request bodies are never written to logs.
- Structured request logs with request ID, method, path, status, and duration.
- `/health` checks actual SQLite connectivity and returns 503 if the database is unavailable.
- Graceful shutdown on SIGINT/SIGTERM and static-asset caching in production.

## Technology

- Node.js 20+
- Express 5
- SQLite + better-sqlite3
- Zod, Helmet, express-rate-limit, dotenv
- HTML, CSS, vanilla JavaScript
- Node test runner + Supertest

## Project structure

```text
Change it to EdVyro-Production-Ready-Capstone/
├── db/schema.sql
├── seed/internships.json
├── src/                 # Express app, database, startup and validation
├── public/              # Frontend HTML, CSS and JavaScript
├── tests/api.test.js
├── docs/
│   ├── ENGINEERING-DECISIONS.md
│   ├── QA-REPORT.md
│   ├── SECURITY-CHECKLIST.md
│   └── WALKTHROUGH-SCRIPT.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Run locally — Windows PowerShell

Requires Node.js 20 or newer. Open this folder in VS Code and run each command separately:

```powershell
npm install
Copy-Item .env.example .env
npm run db:init
npm run db:seed
npm start
```

Open **http://localhost:3000**. The Express server serves both frontend and API from the same origin; a separate frontend server and CORS configuration are not needed. The default database is `db/internships.sqlite` and is generated locally.

### Health check

Open **http://localhost:3000/health**. A healthy response has `status: "success"`, `data.status: "healthy"`, and `data.database: "connected"`. The endpoint runs `SELECT 1`; it is not just a process-alive response.

## API contract

All successful responses use `{ "status": "success", "data": ... }`; list responses also include pagination in `meta`. Errors use `{ "status": "error", "error": { "code": ..., "message": ..., "details": ... } }`.

- `GET /health` — database-aware health check.
- `GET /api/internships?page=1&limit=100` — list; supports `search`, `domain`, and `mode` filters.
- `GET /api/internships/:id` — internship detail.
- `POST /api/internships/:id/applications` — submit an application.

Example application body:

```json
{
  "applicantName": "Demo Applicant",
  "applicantEmail": "demo@example.com",
  "portfolioUrl": "https://example.com"
}
```

## Database setup and seed

```powershell
npm run db:init
npm run db:seed
```

The seed data preserves the supplied IDs `INT-101` through `INT-105`. Applications are stored locally in SQLite. Do not commit the generated database file.

## Automated quality checks

Open a second terminal in the project folder:

```powershell
npm test
npm run check
```

Tests cover listing, filters, pagination, missing records, secure headers, valid applications, invalid name/email, unsafe portfolio URL, duplicate applications, unknown internship IDs, health status, and request ID headers. Record the actual output and date in `docs/QA-REPORT.md`. Do not claim a test passed unless it passes on your machine.

## Security and privacy

- Helmet sets secure HTTP response headers.
- API traffic and application submissions have rate limits.
- Request bodies are limited to 20 KB.
- Zod validates the application on the server; portfolio URLs must use HTTPS.
- SQL uses prepared statements and the database enforces a unique `(internship_id, applicant_email)` pair.
- Logs include request ID, method, path, status, duration, and successful application IDs/internship IDs only. They exclude names, emails, portfolio URLs, tokens, passwords, and request bodies.
- `.env`, SQLite files, and `node_modules/` are excluded by `.gitignore`.

See [`docs/SECURITY-CHECKLIST.md`](docs/SECURITY-CHECKLIST.md) and [`docs/ENGINEERING-DECISIONS.md`](docs/ENGINEERING-DECISIONS.md).

## Accessibility, responsive, performance and regression checks

Use the manual checklist in [`docs/QA-REPORT.md`](docs/QA-REPORT.md). At minimum:

- Keyboard: Tab/Shift+Tab through controls; activate with Enter/Space; Escape closes dialogs; check focus remains visible.
- Responsive: inspect 360px, 768px, and desktop widths; confirm no horizontal overflow at 360px.
- Functional regression: search, both filters, clear filters, details dialog, closed-application state, validation errors, successful submission, duplicate submission, retry state.
- Performance: run Lighthouse in Chrome DevTools on the deployed or local page; record Performance, Accessibility, Best Practices, and SEO scores, plus any major findings.
- Security: run the automated tests, inspect response headers, verify invalid/unsafe/duplicate submissions are rejected, and confirm logs contain no applicant details.

Do not invent scores or screenshots. Add your own evidence under `docs/evidence/` if the reviewer requests it.

## Deployment

This is a Node.js + SQLite application, so deploy it to a host that supports a persistent writable filesystem or configure a managed persistent database. Do not deploy the SQLite database as a static file. Configure `PORT`, `DATABASE_FILE`, and `NODE_ENV=production` in the host's environment settings. Run the seed command once for the initial deployment, then use the host's persistent disk for the SQLite file. Configure the host's health-check path as `/health`.

Before submission, replace the placeholder below with your actual live URL:

**Live application:** _Deploy first, then paste the public URL here._

## Two-minute walkthrough

Follow [`docs/WALKTHROUGH-SCRIPT.md`](docs/WALKTHROUGH-SCRIPT.md). Upload the recording to an accessible video link and add it here:

**Walkthrough video:** _Record and paste the public/view-only video URL here._

## Submission evidence

- GitHub repository: `https://github.com/Santhoshkumaroffi-28/EdVyro-Internship-Board-Integration`
- Live application: _Add after deployment._
- Test report: `docs/QA-REPORT.md` — fill in actual results.
- Walkthrough: _Add after recording._

## Author

Santhoshkumar G  
GitHub: https://github.com/Santhoshkumaroffi-28  
EdVyro — Full Stack Development: Production-Ready Capstone

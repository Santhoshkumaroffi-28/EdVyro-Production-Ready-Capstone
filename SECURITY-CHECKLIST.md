# Task 3 Security Checklist

- [x] Helmet sets standard security response headers.
- [x] General API rate limit: 300 requests per IP per 15 minutes.
- [x] Application endpoint rate limit: 5 attempts per IP per 15 minutes.
- [x] SQLite queries use prepared statements and bound parameters.
- [x] Application fields are validated on the client and again on the server.
- [x] Portfolio URLs must use HTTPS; HTML output is escaped before rendering.
- [x] Duplicate applications are blocked by a database UNIQUE constraint.
- [x] JSON request body is limited to 20 KB.
- [x] Logs contain only event type and generated IDs, not applicant data.
- [x] `.env`, database files, and `node_modules` are excluded by `.gitignore`.

This is a learning project. A public production deployment should additionally use HTTPS, trusted-proxy-aware rate-limit configuration, monitoring, backups, and an appropriate privacy notice/data-retention policy.

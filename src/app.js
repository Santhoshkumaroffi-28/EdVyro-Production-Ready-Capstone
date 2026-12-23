const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { applicationSchema } = require('./validation');
const { randomUUID } = require('node:crypto');

function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));

  // Request logs contain operational metadata only; never log query values or bodies.
  app.use((req, res, next) => {
    const requestId = randomUUID();
    const startedAt = process.hrtime.bigint();
    res.setHeader('X-Request-Id', requestId);
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
      console.info(JSON.stringify({ event: 'http_request', requestId, method: req.method, path: req.path, statusCode: res.statusCode, durationMs: Math.round(durationMs * 100) / 100 }));
    });
    next();
  });

  const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ status: 'error', error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' } }) });
  const applicationLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ status: 'error', error: { code: 'APPLICATION_RATE_LIMITED', message: 'Too many application attempts. Please try again later.' } }) });
  app.use('/api', apiLimiter);

  const ok = (res, statusCode, data, meta) => res.status(statusCode).json({ status: 'success', data, ...(meta ? { meta } : {}) });
  const fail = (res, statusCode, code, message, details) => res.status(statusCode).json({ status: 'error', error: { code, message, ...(details ? { details } : {}) } });
  const parse = row => ({ id: row.id, title: row.title, domain: row.domain, mode: row.mode, location: row.location,
    skills: JSON.parse(row.skills_json), openings: row.openings, applicationsOpen: Boolean(row.applications_open) });

  app.get('/health', (req, res) => {
    try {
      db.prepare('SELECT 1').get();
      return ok(res, 200, { status: 'healthy', database: 'connected', timestamp: new Date().toISOString() });
    } catch {
      return fail(res, 503, 'SERVICE_UNAVAILABLE', 'The service is temporarily unavailable.');
    }
  });
  app.get('/api/internships', (req, res) => {
    const page = Number(req.query.page || 1); const limit = Number(req.query.limit || 20);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) return fail(res, 400, 'INVALID_PAGINATION', 'page must be >= 1 and limit must be between 1 and 100.');
    const conditions = []; const params = [];
    if (req.query.domain) { conditions.push('domain = ?'); params.push(String(req.query.domain).slice(0, 100)); }
    if (req.query.mode) { conditions.push('mode = ?'); params.push(String(req.query.mode).slice(0, 30)); }
    if (req.query.search) { conditions.push('(title LIKE ? OR domain LIKE ? OR location LIKE ? OR skills_json LIKE ?)'); const q = `%${String(req.query.search).slice(0, 80)}%`; params.push(q, q, q, q); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS count FROM internships ${where}`).get(...params).count;
    const rows = db.prepare(`SELECT * FROM internships ${where} ORDER BY id LIMIT ? OFFSET ?`).all(...params, limit, (page - 1) * limit);
    return ok(res, 200, rows.map(parse), { page, limit, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total, hasPreviousPage: page > 1 });
  });
  app.get('/api/internships/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    if (!row) return fail(res, 404, 'INTERNSHIP_NOT_FOUND', 'No internship exists with that ID.');
    return ok(res, 200, parse(row));
  });
  app.post('/api/internships/:id/applications', applicationLimiter, (req, res) => {
    const internship = db.prepare('SELECT id, applications_open FROM internships WHERE id = ?').get(req.params.id);
    if (!internship) return fail(res, 404, 'INTERNSHIP_NOT_FOUND', 'No internship exists with that ID.');
    if (!internship.applications_open) return fail(res, 409, 'APPLICATIONS_CLOSED', 'Applications are closed for this internship.');
    const checked = applicationSchema.safeParse(req.body);
    if (!checked.success) return fail(res, 400, 'VALIDATION_ERROR', 'The application is invalid.', checked.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })));
    const value = checked.data;
    try {
      const result = db.prepare('INSERT INTO applications (internship_id, applicant_name, applicant_email, portfolio_url) VALUES (?, ?, ?, ?)')
        .run(req.params.id, value.applicantName, value.applicantEmail.toLowerCase(), value.portfolioUrl || null);
      // Log only non-sensitive event metadata; never log applicant fields or request bodies.
      console.info(JSON.stringify({ event: 'application_created', applicationId: result.lastInsertRowid, internshipId: req.params.id }));
      return ok(res, 201, { id: result.lastInsertRowid, internshipId: req.params.id, created: true });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return fail(res, 409, 'DUPLICATE_APPLICATION', 'An application already exists for this email and internship.');
      throw error;
    }
  });
  app.use('/api', (req, res) => fail(res, 404, 'ROUTE_NOT_FOUND', 'The requested API route does not exist.'));
  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && 'body' in error) return fail(res, 400, 'INVALID_JSON', 'Request body must contain valid JSON.');
    if (error.type === 'entity.too.large') return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
    console.error(JSON.stringify({ event: 'api_error', errorName: error.name || 'Error', errorCode: error.code || 'UNEXPECTED', requestId: res.getHeader('X-Request-Id') }));
    return fail(res, 500, 'INTERNAL_SERVER_ERROR', 'An unexpected server error occurred.');
  });
  app.use(express.static(require('node:path').join(__dirname, '..', 'public'), { maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0, etag: true, lastModified: true }));
  return app;
}
module.exports = { createApp };

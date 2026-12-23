const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const { createDatabase } = require('../src/db');
const { createApp } = require('../src/app');

function setup() {
  const db = createDatabase(':memory:');
  db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
  const records = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', 'internships.json'), 'utf8')).internships;
  const insert = db.prepare('INSERT INTO internships (id,title,domain,mode,location,skills_json,openings) VALUES (?,?,?,?,?,?,?)');
  records.forEach(item => insert.run(item.id,item.title,item.domain,item.mode,item.location,JSON.stringify(item.skills),item.openings));
  return { db, app: createApp(db) };
}

test('GET list returns seed records and pagination envelope', async () => {
  const { db, app } = setup();
  const res = await request(app).get('/api/internships?page=1&limit=2');
  assert.equal(res.status, 200); assert.equal(res.body.status, 'success'); assert.equal(res.body.data.length, 2); assert.equal(res.body.meta.total, 5); assert.equal(res.body.meta.hasNextPage, true); db.close();
});

test('GET supports search and filters', async () => {
  const { db, app } = setup();
  const res = await request(app).get('/api/internships?domain=UI%2FUX&mode=Remote');
  assert.equal(res.status, 200); assert.equal(res.body.data.length, 1); assert.equal(res.body.data[0].id, 'INT-103'); db.close();
});

test('missing internship returns 404 and secure headers are present', async () => {
  const { db, app } = setup();
  const res = await request(app).get('/api/internships/UNKNOWN');
  assert.equal(res.status, 404); assert.equal(res.body.error.code, 'INTERNSHIP_NOT_FOUND'); assert.ok(res.headers['x-content-type-options']); db.close();
});

test('valid application is stored and returns 201', async () => {
  const { db, app } = setup();
  const res = await request(app).post('/api/internships/INT-101/applications').send({ applicantName: 'Demo Applicant', applicantEmail: 'demo@example.com', portfolioUrl: 'https://example.com' });
  assert.equal(res.status, 201); assert.equal(res.body.data.created, true); assert.equal(db.prepare('SELECT COUNT(*) AS count FROM applications').get().count, 1); db.close();
});

test('invalid name and email are rejected by server validation', async () => {
  const { db, app } = setup();
  const res = await request(app).post('/api/internships/INT-101/applications').send({ applicantName: 'A', applicantEmail: 'not-an-email' });
  assert.equal(res.status, 400); assert.equal(res.body.error.code, 'VALIDATION_ERROR'); assert.ok(res.body.error.details.length >= 1); db.close();
});

test('unsafe non-HTTPS portfolio URL is rejected', async () => {
  const { db, app } = setup();
  const res = await request(app).post('/api/internships/INT-101/applications').send({ applicantName: 'Demo Applicant', applicantEmail: 'demo@example.com', portfolioUrl: 'http://example.com' });
  assert.equal(res.status, 400); assert.equal(res.body.error.code, 'VALIDATION_ERROR'); db.close();
});

test('duplicate application for same email and internship returns 409', async () => {
  const { db, app } = setup();
  const body = { applicantName: 'Demo Applicant', applicantEmail: 'demo@example.com' };
  assert.equal((await request(app).post('/api/internships/INT-101/applications').send(body)).status, 201);
  const duplicate = await request(app).post('/api/internships/INT-101/applications').send(body);
  assert.equal(duplicate.status, 409); assert.equal(duplicate.body.error.code, 'DUPLICATE_APPLICATION'); db.close();
});

test('unknown application target returns 404', async () => {
  const { db, app } = setup();
  const res = await request(app).post('/api/internships/NOPE/applications').send({ applicantName: 'Demo Applicant', applicantEmail: 'demo@example.com' });
  assert.equal(res.status, 404); db.close();
});


test('health endpoint confirms database connectivity and request ID', async () => {
  const { db, app } = setup();
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.status, 'healthy');
  assert.equal(res.body.data.database, 'connected');
  assert.ok(res.headers['x-request-id']);
  db.close();
});

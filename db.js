require('dotenv').config();
const path = require('node:path');
const fs = require('node:fs');
const Database = require('better-sqlite3');

function createDatabase(filename = process.env.DATABASE_FILE || './db/internships.sqlite') {
  const resolved = filename === ':memory:' ? filename : path.resolve(process.cwd(), filename);
  if (resolved !== ':memory:') fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const db = new Database(resolved);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  return db;
}
module.exports = { createDatabase };

const fs = require('node:fs');
const path = require('node:path');
const { createDatabase } = require('./db');
const db = createDatabase();
db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
db.close();
console.log('Database schema initialized.');

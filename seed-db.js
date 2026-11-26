const fs = require('node:fs');
const path = require('node:path');
const { createDatabase } = require('./db');
const db = createDatabase();
db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
const records = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', 'internships.json'), 'utf8')).internships;
const insert = db.prepare(`INSERT INTO internships (id,title,domain,mode,location,skills_json,openings) VALUES (@id,@title,@domain,@mode,@location,@skills_json,@openings)
 ON CONFLICT(id) DO UPDATE SET title=excluded.title, domain=excluded.domain, mode=excluded.mode, location=excluded.location, skills_json=excluded.skills_json, openings=excluded.openings`);
const seed = db.transaction(items => items.forEach(item => insert.run({ ...item, skills_json: JSON.stringify(item.skills) })));
seed(records); db.close(); console.log(`Seeded ${records.length} internship records.`);

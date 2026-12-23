require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { createDatabase } = require('./db');
const { createApp } = require('./app');

const db = createDatabase();
db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
const app = createApp(db);
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => {
  console.info(JSON.stringify({ event: 'server_started', port, environment: process.env.NODE_ENV || 'development' }));
});

function shutdown(signal) {
  console.info(JSON.stringify({ event: 'server_shutdown', signal }));
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

/**
 * SQLite database initialization
 * Uses better-sqlite3 for synchronous access in route handlers
 */
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'todo.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(date);
`);

module.exports = db;

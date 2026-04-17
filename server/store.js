/**
 * SQLite task store
 * Grouped by date: dateKey => tasks[]
 */
const db = require('./db');

function getAll(dateKey) {
    const stmt = db.prepare('SELECT id, title, completed FROM tasks WHERE date = ? ORDER BY rowid ASC');
    return stmt.all(dateKey).map((t) => ({ ...t, completed: Boolean(t.completed) }));
}

function add(dateKey, task) {
    const item = {
        id: task.id || generateId(),
        title: task.title,
        completed: Boolean(task.completed),
    };
    const stmt = db.prepare('INSERT INTO tasks (id, date, title, completed) VALUES (?, ?, ?, ?)');
    stmt.run(item.id, dateKey, item.title, item.completed ? 1 : 0);
    return item;
}

function update(dateKey, id, patch) {
    const current = db
        .prepare('SELECT id, title, completed FROM tasks WHERE id = ? AND date = ?')
        .get(id, dateKey);
    if (!current) return null;
    const next = {
        title: typeof patch.title === 'string' ? patch.title : current.title,
        completed: typeof patch.completed === 'boolean' ? patch.completed : Boolean(current.completed),
    };
    db.prepare('UPDATE tasks SET title = ?, completed = ? WHERE id = ? AND date = ?')
        .run(next.title, next.completed ? 1 : 0, id, dateKey);
    return { id, ...next };
}

function remove(dateKey, id) {
    const result = db.prepare('DELETE FROM tasks WHERE id = ? AND date = ?').run(id, dateKey);
    return result.changes;
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

module.exports = { getAll, add, update, remove };

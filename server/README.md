# To Do List Server

Node.js + Express, providing a REST API for task CRUD operations.

## Setup & Run

```bash
cd server
npm install
npm start
```

Default port is `3000`, configurable via the `PORT` environment variable.

## API Reference

| Method | Path                               | Description    |
|--------|------------------------------------|----------------|
| GET    | /api/tasks?date=YYYY-MM-DD         | Get tasks for a date |
| POST   | /api/tasks                         | Create a task, body: `{ title, id?, completed?, date }` |
| PATCH  | /api/tasks/:id?date=YYYY-MM-DD     | Update a task, body: `{ title?, completed? }` |
| DELETE | /api/tasks/:id?date=YYYY-MM-DD     | Delete a task  |

Task shape: `{ id: string, title: string, completed: boolean }`.

## Storage

Uses SQLite (file `server/todo.db`), grouped by date for persistent storage.

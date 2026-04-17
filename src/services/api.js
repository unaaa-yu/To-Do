/**
 * Task API client
 */
const API_BASE = __DEV__ ? 'http://localhost:3000' : ''; 

/* Fetch tasks by date */
export async function fetchTasks(dateKey) {
    if (!API_BASE) return null;
    try {
        const qs = dateKey ? `?date=${encodeURIComponent(dateKey)}` : '';
        const res = await fetch(`${API_BASE}/api/tasks${qs}`);
        if (!res.ok) return null;
        const data = await res.json();
        return Array.isArray(data) ? data : null;
    } catch (err) {
        return null;
    }
}

/* Create a task for a date */
export async function createTask(task, dateKey) {
    if (!API_BASE) return null;
    try {
        const res = await fetch(`${API_BASE}/api/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...task, date: dateKey }),
        });
        if (!res.ok) return null;
        return await res.json();
    } catch (err) {
        return null;
    }
}

/* Update a task for a date */
export async function updateTask(id, patch, dateKey) {
    if (!API_BASE) return null;
    try {
        const qs = dateKey ? `?date=${encodeURIComponent(dateKey)}` : '';
        const res = await fetch(`${API_BASE}/api/tasks/${id}${qs}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
        });
        if (!res.ok) return null;
        return await res.json();
    } catch (err) {
        return null;
    }
}

/* Delete a task for a date */
export async function deleteTask(id, dateKey) {
    if (!API_BASE) return null;
    try {
        const qs = dateKey ? `?date=${encodeURIComponent(dateKey)}` : '';
        const res = await fetch(`${API_BASE}/api/tasks/${id}${qs}`, { method: 'DELETE' });
        return res.ok;
    } catch (err) {
        return null;
    }
}

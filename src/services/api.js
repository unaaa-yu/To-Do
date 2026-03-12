/**
 * 与服务端任务 API 通信
 */
const API_BASE = __DEV__ ? 'http://localhost:3000' : ''; 

/* 按日期获取任务列表 */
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

/* 按日期新增任务 */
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

/* 按日期更新任务 */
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

/* 按日期删除任务 */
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

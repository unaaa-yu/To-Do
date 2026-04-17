/**
 * Task API routes
 * GET /api/tasks?date=YYYY-MM-DD        Get all tasks for a date
 * POST /api/tasks                       Create a task (body must include date)
 * PATCH /api/tasks/:id?date=YYYY-MM-DD  Update a task (including status toggle)
 * DELETE /api/tasks/:id?date=YYYY-MM-DD Delete a task
 */
const express = require('express');
const router = express.Router();
const store = require('../store');

router.get('/', (req, res) => {
    const dateKey = req.query.date;
    if (!dateKey) return res.status(400).json({ error: 'date is required' });
    res.json(store.getAll(dateKey));
});

router.post('/', (req, res) => {
    const { id, title, completed, date } = req.body;
    if (!title || typeof title !== 'string') {
        return res.status(400).json({ error: 'title is required' });
    }
    if (!date) {
        return res.status(400).json({ error: 'date is required' });
    }
    const task = store.add(date, { id, title, completed });
    res.status(201).json(task);
});

router.patch('/:id', (req, res) => {
    const dateKey = req.query.date;
    if (!dateKey) return res.status(400).json({ error: 'date is required' });
    const updated = store.update(dateKey, req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'task not found' });
    res.json(updated);
});

router.delete('/:id', (req, res) => {
    const dateKey = req.query.date;
    if (!dateKey) return res.status(400).json({ error: 'date is required' });
    const ok = store.remove(dateKey, req.params.id);
    if (!ok) return res.status(404).json({ error: 'task not found' });
    res.status(204).send();
});

module.exports = router;

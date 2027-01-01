import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const formatGoal = (row) => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  targetAmount: Number(row.target_amount),
  savedAmount: Number(row.saved_amount),
  deadline: row.deadline
    ? row.deadline instanceof Date
      ? row.deadline.toISOString().slice(0, 10)
      : String(row.deadline).slice(0, 10)
    : '',
  note: row.note || '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// GET /api/savings
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM savings_goals
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );
    return res.json({ savingsGoals: result.rows.map(formatGoal) });
  } catch (err) {
    console.error('Get savings goals error:', err);
    return res.status(500).json({ error: 'Failed to fetch savings goals.' });
  }
});

// POST /api/savings
router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const targetAmount = Number(req.body.targetAmount);
    const savedAmount = Math.max(0, Number(req.body.savedAmount) || 0);
    const deadline = req.body.deadline ? String(req.body.deadline).trim() : null;
    const note = String(req.body.note || '').trim();

    if (!name) {
      return res.status(400).json({ error: 'Goal name is required.' });
    }
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      return res.status(400).json({ error: 'Target amount must be positive.' });
    }

    const result = await query(
      `INSERT INTO savings_goals (user_id, name, target_amount, saved_amount, deadline, note)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.userId, name, targetAmount, savedAmount, deadline || null, note]
    );

    return res.status(201).json({ goal: formatGoal(result.rows[0]) });
  } catch (err) {
    console.error('Create savings goal error:', err);
    return res.status(500).json({ error: 'Failed to create savings goal.' });
  }
});

// PUT /api/savings/:id
router.put('/:id', async (req, res) => {
  try {
    const existing = await query(
      'SELECT * FROM savings_goals WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Savings goal not found.' });
    }

    const current = existing.rows[0];
    const nextName =
      req.body.name !== undefined ? String(req.body.name).trim() : current.name;
    const nextTarget =
      req.body.targetAmount !== undefined
        ? Number(req.body.targetAmount)
        : Number(current.target_amount);
    const nextSaved =
      req.body.savedAmount !== undefined
        ? Math.max(0, Number(req.body.savedAmount))
        : Number(current.saved_amount);
    const nextDeadline =
      req.body.deadline !== undefined
        ? req.body.deadline
          ? String(req.body.deadline).trim()
          : null
        : current.deadline;
    const nextNote =
      req.body.note !== undefined ? String(req.body.note).trim() : current.note;

    if (!nextName) {
      return res.status(400).json({ error: 'Goal name is required.' });
    }
    if (!Number.isFinite(nextTarget) || nextTarget <= 0) {
      return res.status(400).json({ error: 'Target amount must be positive.' });
    }

    const result = await query(
      `UPDATE savings_goals
       SET name = $1, target_amount = $2, saved_amount = $3,
           deadline = $4, note = $5, updated_at = NOW()
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [nextName, nextTarget, nextSaved, nextDeadline, nextNote, req.params.id, req.userId]
    );

    return res.json({ goal: formatGoal(result.rows[0]) });
  } catch (err) {
    console.error('Update savings goal error:', err);
    return res.status(500).json({ error: 'Failed to update savings goal.' });
  }
});

// DELETE /api/savings/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM savings_goals WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Savings goal not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete savings goal error:', err);
    return res.status(500).json({ error: 'Failed to delete savings goal.' });
  }
});

export default router;

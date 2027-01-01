import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const formatBudget = (row) => ({
  id: row.id,
  userId: row.user_id,
  category: row.category,
  limit: Number(row.limit_amount),
  month: row.month,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// GET /api/budgets
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM budgets
       WHERE user_id = $1
       ORDER BY month DESC, category ASC`,
      [req.userId]
    );
    return res.json({ budgets: result.rows.map(formatBudget) });
  } catch (err) {
    console.error('Get budgets error:', err);
    return res.status(500).json({ error: 'Failed to fetch budgets.' });
  }
});

// POST /api/budgets (upsert per user + category + month)
router.post('/', async (req, res) => {
  try {
    const category = String(req.body.category || '').trim();
    const month = String(req.body.month || '').trim();
    const limit = Number(req.body.limit);

    if (!category || !month) {
      return res.status(400).json({ error: 'Category and month are required.' });
    }
    if (!Number.isFinite(limit) || limit <= 0) {
      return res.status(400).json({ error: 'Budget limit must be a positive number.' });
    }

    const result = await query(
      `INSERT INTO budgets (user_id, category, limit_amount, month)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, category, month)
       DO UPDATE SET limit_amount = EXCLUDED.limit_amount, updated_at = NOW()
       RETURNING *`,
      [req.userId, category, limit, month]
    );

    return res.status(201).json({ budget: formatBudget(result.rows[0]) });
  } catch (err) {
    console.error('Create budget error:', err);
    return res.status(500).json({ error: 'Failed to save budget.' });
  }
});

// PUT /api/budgets/:id
router.put('/:id', async (req, res) => {
  try {
    const existing = await query(
      'SELECT * FROM budgets WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Budget not found.' });
    }

    const current = existing.rows[0];
    const nextCategory =
      req.body.category !== undefined ? String(req.body.category).trim() : current.category;
    const nextMonth =
      req.body.month !== undefined ? String(req.body.month).trim() : current.month;
    const nextLimit =
      req.body.limit !== undefined ? Number(req.body.limit) : Number(current.limit_amount);

    if (!Number.isFinite(nextLimit) || nextLimit <= 0) {
      return res.status(400).json({ error: 'Budget limit must be a positive number.' });
    }

    const result = await query(
      `UPDATE budgets
       SET category = $1, month = $2, limit_amount = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [nextCategory, nextMonth, nextLimit, req.params.id, req.userId]
    );

    return res.json({ budget: formatBudget(result.rows[0]) });
  } catch (err) {
    console.error('Update budget error:', err);
    return res.status(500).json({ error: 'Failed to update budget.' });
  }
});

// DELETE /api/budgets/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM budgets WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Budget not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete budget error:', err);
    return res.status(500).json({ error: 'Failed to delete budget.' });
  }
});

export default router;

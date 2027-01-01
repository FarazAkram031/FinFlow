import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const formatTransaction = (row) => ({
  id: row.id,
  userId: row.user_id,
  type: row.type,
  title: row.title,
  amount: Number(row.amount),
  category: row.category,
  date:
    row.date instanceof Date
      ? row.date.toISOString().slice(0, 10)
      : String(row.date).slice(0, 10),
  paymentMethod: row.payment_method || 'UPI',
  description: row.description || '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM transactions
       WHERE user_id = $1
       ORDER BY date DESC, created_at DESC`,
      [req.userId]
    );
    return res.json({ transactions: result.rows.map(formatTransaction) });
  } catch (err) {
    console.error('Get transactions error:', err);
    return res.status(500).json({ error: 'Failed to fetch transactions.' });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { type, title, amount, category, date, paymentMethod, description } = req.body;
    const numericAmount = Number(amount);

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be income or expense.' });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }
    if (!category || !date) {
      return res.status(400).json({ error: 'Category and date are required.' });
    }

    const result = await query(
      `INSERT INTO transactions
         (user_id, type, title, amount, category, date, payment_method, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.userId,
        type,
        String(title).trim(),
        numericAmount,
        String(category).trim(),
        date,
        String(paymentMethod || 'UPI').trim(),
        String(description || '').trim(),
      ]
    );

    return res.status(201).json({ transaction: formatTransaction(result.rows[0]) });
  } catch (err) {
    console.error('Create transaction error:', err);
    return res.status(500).json({ error: 'Failed to create transaction.' });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }

    const current = existing.rows[0];
    const nextType = ['income', 'expense'].includes(req.body.type)
      ? req.body.type
      : current.type;
    const nextTitle =
      req.body.title !== undefined ? String(req.body.title).trim() : current.title;
    const nextAmount =
      req.body.amount !== undefined ? Number(req.body.amount) : Number(current.amount);
    const nextCategory =
      req.body.category !== undefined ? String(req.body.category).trim() : current.category;
    const nextDate = req.body.date !== undefined ? req.body.date : current.date;
    const nextMethod =
      req.body.paymentMethod !== undefined
        ? String(req.body.paymentMethod).trim()
        : current.payment_method;
    const nextDesc =
      req.body.description !== undefined
        ? String(req.body.description).trim()
        : current.description;

    if (!nextTitle) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }

    const result = await query(
      `UPDATE transactions
       SET type = $1, title = $2, amount = $3, category = $4,
           date = $5, payment_method = $6, description = $7, updated_at = NOW()
       WHERE id = $8 AND user_id = $9
       RETURNING *`,
      [nextType, nextTitle, nextAmount, nextCategory, nextDate, nextMethod, nextDesc, id, req.userId]
    );

    return res.json({ transaction: formatTransaction(result.rows[0]) });
  } catch (err) {
    console.error('Update transaction error:', err);
    return res.status(500).json({ error: 'Failed to update transaction.' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete transaction error:', err);
    return res.status(500).json({ error: 'Failed to delete transaction.' });
  }
});

export default router;

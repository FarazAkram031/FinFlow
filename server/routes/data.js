import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// DELETE /api/data/clear - clear all financial records for current user
router.delete('/clear', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM transactions WHERE user_id = $1', [req.userId]);
    await client.query('DELETE FROM budgets WHERE user_id = $1', [req.userId]);
    await client.query('DELETE FROM savings_goals WHERE user_id = $1', [req.userId]);
    await client.query('COMMIT');
    return res.json({ message: 'All financial data cleared.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Clear data error:', err);
    return res.status(500).json({ error: 'Failed to clear financial data.' });
  } finally {
    client.release();
  }
});

// POST /api/data/sample - seed realistic demo records for the current user
router.post('/sample', async (req, res) => {
  const client = await pool.connect();
  try {
    const now = new Date();
    const dateMonthsAgo = (monthsAgo, day) => {
      const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28));
      return d.toISOString().slice(0, 10);
    };
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const sampleTransactions = [
      { type: 'income', title: 'Monthly Salary', amount: 55000, category: 'Salary', date: dateMonthsAgo(0, 1), paymentMethod: 'Bank Transfer', description: 'Software Intern Stipend & Salary' },
      { type: 'income', title: 'React Freelance Project', amount: 18500, category: 'Freelancing', date: dateMonthsAgo(0, 8), paymentMethod: 'UPI', description: 'Landing page build for local client' },
      { type: 'expense', title: 'Hostel & Electricity Bill', amount: 8500, category: 'Bills', date: dateMonthsAgo(0, 3), paymentMethod: 'UPI', description: 'Monthly rent and utilities' },
      { type: 'expense', title: 'Groceries & Dining', amount: 6200, category: 'Food', date: dateMonthsAgo(0, 5), paymentMethod: 'Debit Card', description: 'Weekly groceries and canteen meals' },
      { type: 'expense', title: 'Textbooks & Online Course', amount: 4800, category: 'Education', date: dateMonthsAgo(0, 9), paymentMethod: 'Credit Card', description: 'Data Structures & Cloud certification' },
      { type: 'expense', title: 'Metro & Fuel Pass', amount: 2400, category: 'Transportation', date: dateMonthsAgo(0, 11), paymentMethod: 'UPI', description: 'Daily commute pass' },
      { type: 'expense', title: 'Headphones Purchase', amount: 3900, category: 'Shopping', date: dateMonthsAgo(0, 12), paymentMethod: 'Credit Card', description: 'Wireless study headphones' },
      { type: 'expense', title: 'Movie & Weekend Outing', amount: 1800, category: 'Entertainment', date: dateMonthsAgo(0, 14), paymentMethod: 'UPI', description: 'Weekend with friends' },
      { type: 'expense', title: 'Dental Checkup', amount: 2100, category: 'Healthcare', date: dateMonthsAgo(0, 16), paymentMethod: 'Cash', description: 'Routine clinic visit' },

      { type: 'income', title: 'Monthly Salary', amount: 52000, category: 'Salary', date: dateMonthsAgo(1, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary credit' },
      { type: 'income', title: 'Dividend Payout', amount: 3500, category: 'Investment', date: dateMonthsAgo(1, 15), paymentMethod: 'Bank Transfer', description: 'Mutual fund quarterly return' },
      { type: 'expense', title: 'Rent & Internet', amount: 8200, category: 'Bills', date: dateMonthsAgo(1, 3), paymentMethod: 'UPI', description: 'Monthly utilities' },
      { type: 'expense', title: 'Food & Cafes', amount: 5900, category: 'Food', date: dateMonthsAgo(1, 10), paymentMethod: 'UPI', description: 'Dining expenses' },
      { type: 'expense', title: 'Lab Equipment', amount: 3200, category: 'Education', date: dateMonthsAgo(1, 18), paymentMethod: 'Debit Card', description: 'Arduino kit for mini project' },
      { type: 'expense', title: 'Bus & Cab Rides', amount: 2100, category: 'Transportation', date: dateMonthsAgo(1, 20), paymentMethod: 'Wallet', description: 'College commute' },

      { type: 'income', title: 'Monthly Salary', amount: 52000, category: 'Salary', date: dateMonthsAgo(2, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary' },
      { type: 'income', title: 'UI Design Gig', amount: 12000, category: 'Freelancing', date: dateMonthsAgo(2, 12), paymentMethod: 'UPI', description: 'Figma prototype design' },
      { type: 'expense', title: 'Rent & Bills', amount: 8000, category: 'Bills', date: dateMonthsAgo(2, 4), paymentMethod: 'UPI', description: 'Monthly bills' },
      { type: 'expense', title: 'Clothing Sale', amount: 6500, category: 'Shopping', date: dateMonthsAgo(2, 15), paymentMethod: 'Credit Card', description: 'Seasonal wardrobe refresh' },
      { type: 'expense', title: 'Restaurants & Groceries', amount: 5400, category: 'Food', date: dateMonthsAgo(2, 22), paymentMethod: 'UPI', description: 'Monthly food spend' },

      { type: 'income', title: 'Monthly Salary', amount: 50000, category: 'Salary', date: dateMonthsAgo(3, 1), paymentMethod: 'Bank Transfer', description: 'Monthly salary' },
      { type: 'expense', title: 'Rent & Power', amount: 7800, category: 'Bills', date: dateMonthsAgo(3, 4), paymentMethod: 'Bank Transfer', description: 'Fixed utilities' },
      { type: 'expense', title: 'Food & Snacks', amount: 4900, category: 'Food', date: dateMonthsAgo(3, 14), paymentMethod: 'UPI', description: 'Food expenses' },
      { type: 'expense', title: 'Concert Tickets', amount: 3400, category: 'Entertainment', date: dateMonthsAgo(3, 19), paymentMethod: 'Credit Card', description: 'College fest pass' },
      { type: 'expense', title: 'Travel Home', amount: 4100, category: 'Transportation', date: dateMonthsAgo(3, 25), paymentMethod: 'Debit Card', description: 'Round trip train tickets' },
    ];

    const sampleBudgets = [
      { category: 'Food', limit: 5500, month: currentMonth },
      { category: 'Bills', limit: 10000, month: currentMonth },
      { category: 'Education', limit: 6000, month: currentMonth },
      { category: 'Shopping', limit: 5000, month: currentMonth },
      { category: 'Transportation', limit: 3500, month: currentMonth },
      { category: 'Entertainment', limit: 3000, month: currentMonth },
    ];

    const sampleGoals = [
      { name: 'Emergency Fund', targetAmount: 100000, savedAmount: 65000, deadline: dateMonthsAgo(-6, 15), note: '6 months of living expenses' },
      { name: 'New MacBook / Laptop', targetAmount: 85000, savedAmount: 52000, deadline: dateMonthsAgo(-4, 1), note: 'For final year engineering project' },
      { name: 'Goa Graduation Trip', targetAmount: 25000, savedAmount: 25000, deadline: dateMonthsAgo(-2, 20), note: 'Completed trip savings!' },
    ];

    await client.query('BEGIN');

    for (const tx of sampleTransactions) {
      await client.query(
        `INSERT INTO transactions
           (user_id, type, title, amount, category, date, payment_method, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [req.userId, tx.type, tx.title, tx.amount, tx.category, tx.date, tx.paymentMethod, tx.description]
      );
    }

    for (const b of sampleBudgets) {
      await client.query(
        `INSERT INTO budgets (user_id, category, limit_amount, month)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, category, month)
         DO UPDATE SET limit_amount = EXCLUDED.limit_amount, updated_at = NOW()`,
        [req.userId, b.category, b.limit, b.month]
      );
    }

    for (const g of sampleGoals) {
      await client.query(
        `INSERT INTO savings_goals (user_id, name, target_amount, saved_amount, deadline, note)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [req.userId, g.name, g.targetAmount, g.savedAmount, g.deadline, g.note]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ message: 'Sample data seeded successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed sample data error:', err);
    return res.status(500).json({ error: 'Failed to load sample data.' });
  } finally {
    client.release();
  }
});

export default router;

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const formatUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone || '',
  role: row.role || 'Student / Personal Account',
  theme: row.theme || 'light',
  currency: row.currency || 'INR',
  createdAt: row.created_at,
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, phone, role, theme, currency, created_at`,
      [name, email, passwordHash]
    );

    const user = formatUser(result.rows[0]);
    const token = signToken(user.id);
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to create account.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const result = await query(
      `SELECT id, name, email, password_hash, phone, role, theme, currency, created_at
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const row = result.rows[0];
    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = formatUser(row);
    const token = signToken(user.id);
    return res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Failed to sign in.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, email, phone, role, theme, currency, created_at
       FROM users WHERE id = $1`,
      [req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: formatUser(result.rows[0]) });
  } catch (err) {
    console.error('Fetch me error:', err);
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const role = String(req.body.role || '').trim();

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    const duplicate = await query(
      'SELECT id FROM users WHERE email = $1 AND id <> $2',
      [email, req.userId]
    );
    if (duplicate.rowCount > 0) {
      return res.status(409).json({ error: 'That email is already used by another account.' });
    }

    const result = await query(
      `UPDATE users
       SET name = $1, email = $2, phone = $3, role = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING id, name, email, phone, role, theme, currency, created_at`,
      [name, email, phone, role, req.userId]
    );

    return res.json({ user: formatUser(result.rows[0]) });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// PUT /api/auth/password
router.put('/password', requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Please fill in all password fields.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const result = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const valid = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [newHash, req.userId]
    );

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password change error:', err);
    return res.status(500).json({ error: 'Failed to update password.' });
  }
});

// PUT /api/auth/settings
router.put('/settings', requireAuth, async (req, res) => {
  try {
    const allowedThemes = ['light', 'dark'];
    const allowedCurrencies = ['INR', 'USD', 'EUR', 'GBP'];

    const currentRes = await query(
      'SELECT theme, currency FROM users WHERE id = $1',
      [req.userId]
    );
    if (currentRes.rowCount === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const nextTheme = allowedThemes.includes(req.body.theme)
      ? req.body.theme
      : currentRes.rows[0].theme;
    const nextCurrency = allowedCurrencies.includes(req.body.currency)
      ? req.body.currency
      : currentRes.rows[0].currency;

    const result = await query(
      `UPDATE users
       SET theme = $1, currency = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, phone, role, theme, currency, created_at`,
      [nextTheme, nextCurrency, req.userId]
    );

    return res.json({ user: formatUser(result.rows[0]) });
  } catch (err) {
    console.error('Settings update error:', err);
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
});

export default router;

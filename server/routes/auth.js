const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { getJwtSecret, JWT_EXPIRES_IN, COOKIE_NAME, IS_VERCEL } = require('../config');
const { queryAll, queryOne, execute, logAudit } = require('../db');
const { requireAuth, requireRole, asyncHandler } = require('../middleware/auth');
const { ROLES } = require('../constants');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' }
});

function signSession(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function setSessionCookie(res, token, req) {
  const isHttps =
    IS_VERCEL ||
    Boolean(req?.secure) ||
    String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    maxAge: 12 * 60 * 60 * 1000,
    path: '/'
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

// Check if initial admin setup is required (no user accounts exist yet)
router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const row = await queryOne('SELECT COUNT(*) AS count FROM users');
    res.json({ needsSetup: !row || Number(row.count) === 0 });
  })
);

// One-time Initial Administrator Setup (disabled once any admin account exists)
router.post(
  '/setup',
  authLimiter,
  asyncHandler(async (req, res) => {
    const row = await queryOne('SELECT COUNT(*) AS count FROM users');
    if (row && Number(row.count) > 0) {
      return res.status(403).json({ error: 'Initial administrator setup has already been completed.' });
    }

    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (password.length < 10) {
      return res.status(400).json({ error: 'Password must be at least 10 characters long.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const nowIso = new Date().toISOString();
    const result = await execute(
      `INSERT INTO users (name, email, password_hash, role, is_active, last_login_at, created_at, updated_at) VALUES (?, ?, ?, 'super_admin', 1, ?, ?, ?)`,
      [name, email, passwordHash, nowIso, nowIso, nowIso]
    );

    const user = await queryOne(
      'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = ?',
      [result.lastInsertRowid]
    );

    await logAudit({
      user,
      action: 'ADMIN_SETUP',
      entityType: 'user',
      entityId: user.id,
      summary: `Initial super_admin account created for ${user.email}`
    });

    const token = signSession(user);
    setSessionCookie(res, token, req);
    res.status(201).json({ user, token });
  })
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const nowIso = new Date().toISOString();
    await execute(`UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?`, [
      nowIso,
      nowIso,
      user.id
    ]);

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      last_login_at: nowIso
    };

    await logAudit({
      user: safeUser,
      action: 'LOGIN',
      entityType: 'user',
      entityId: user.id,
      summary: `Signed in (${user.role})`
    });

    const token = signSession(safeUser);
    setSessionCookie(res, token, req);
    res.json({ user: safeUser, token });
  })
);

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Admin user management (super_admin only)
router.get(
  '/users',
  requireAuth,
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const users = await queryAll(
      'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ users });
  })
);

router.post(
  '/users',
  requireAuth,
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const role = String(req.body?.role || 'operations').trim();

    if (name.length < 2) return res.status(400).json({ error: 'Name is required.' });
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Valid email is required.' });
    if (password.length < 10) return res.status(400).json({ error: 'Password must be at least 10 characters.' });
    if (!ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role specified.' });

    const exists = await queryOne('SELECT id FROM users WHERE email = ?', [email]);
    if (exists) return res.status(409).json({ error: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const nowIso = new Date().toISOString();
    const result = await execute(
      'INSERT INTO users (name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
      [name, email, passwordHash, role, nowIso, nowIso]
    );

    const created = await queryOne(
      'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = ?',
      [result.lastInsertRowid]
    );

    await logAudit({
      user: req.user,
      action: 'CREATE_USER',
      entityType: 'user',
      entityId: created.id,
      summary: `Created ${role} account for ${email}`
    });

    res.status(201).json({ user: created });
  })
);

router.patch(
  '/users/:id',
  requireAuth,
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const targetId = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM users WHERE id = ?', [targetId]);
    if (!existing) return res.status(404).json({ error: 'User not found.' });

    const updates = [];
    const params = [];

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
      updates.push('name = ?');
      params.push(name);
    }
    if (req.body?.role !== undefined) {
      if (!ROLES.includes(req.body.role)) return res.status(400).json({ error: 'Invalid role.' });
      if (targetId === req.user.id && req.body.role !== 'super_admin') {
        return res.status(400).json({ error: 'You cannot downgrade your own super_admin role.' });
      }
      updates.push('role = ?');
      params.push(req.body.role);
    }
    if (req.body?.is_active !== undefined) {
      const active = req.body.is_active ? 1 : 0;
      if (targetId === req.user.id && active === 0) {
        return res.status(400).json({ error: 'You cannot deactivate your own account.' });
      }
      updates.push('is_active = ?');
      params.push(active);
    }
    if (req.body?.password) {
      if (String(req.body.password).length < 10) {
        return res.status(400).json({ error: 'New password must be at least 10 characters.' });
      }
      const hash = await bcrypt.hash(String(req.body.password), 12);
      updates.push('password_hash = ?');
      params.push(hash);
    }

    if (!updates.length) return res.status(400).json({ error: 'No changes provided.' });
    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(targetId);

    await execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

    const updated = await queryOne(
      'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = ?',
      [targetId]
    );

    await logAudit({
      user: req.user,
      action: 'UPDATE_USER',
      entityType: 'user',
      entityId: targetId,
      summary: `Updated account ${updated.email}`
    });

    res.json({ user: updated });
  })
);

module.exports = router;

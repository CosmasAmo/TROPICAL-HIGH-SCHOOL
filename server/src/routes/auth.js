import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { query, queryOne, withTransaction } from '../config/db.js';
import { asyncHandler, ApiError, forbidden } from '../utils/errors.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, setupSchema, changePasswordSchema } from '../validation/schemas.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import {
  clearAuthCookie,
  clearCsrfCookie,
  ensureCsrfToken,
  setAuthCookie,
  signSession,
} from '../utils/authCookies.js';
import { logActivity, clientIp } from '../utils/activity.js';

const router = express.Router();
const DUMMY_HASH = '$2b$12$KAn7QoT1ETVcdJ98W0pmuOHegyGBzvqeXtXUZAtd.l7chzq87Pa4S';

export function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: Boolean(user.is_active),
    lastLoginAt: user.last_login_at,
    createdAt: user.created_at,
  };
}

function setupTokenIsValid(provided) {
  if (!env.adminSetupToken) return true;
  const a = Buffer.from(String(provided || ''));
  const b = Buffer.from(env.adminSetupToken);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

router.get(
  '/csrf',
  asyncHandler(async (req, res) => {
    const csrfToken = ensureCsrfToken(req, res);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { csrfToken } });
  }),
);

router.get(
  '/setup-status',
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT COUNT(*) AS count FROM users');
    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: { setupRequired: Number(rows[0].count) === 0, tokenRequired: Boolean(env.adminSetupToken) },
    });
  }),
);

router.post(
  '/setup',
  validate(setupSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, setupToken } = req.body;

    const existing = await query('SELECT COUNT(*) AS count FROM users');
    if (Number(existing[0].count) > 0) {
      throw forbidden('Initial administrator setup has already been completed.');
    }

    if (!setupTokenIsValid(setupToken)) {
      throw new ApiError(403, 'The one-time setup token is not valid. Check ADMIN_SETUP_TOKEN in the server environment.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await withTransaction(async (connection) => {
      const [insert] = await connection.execute(
        `INSERT INTO users (name, email, password_hash, role, is_active, last_login_at)
         VALUES (?, ?, ?, 'super_admin', 1, NOW())`,
        [name, email, passwordHash],
      );
      const [rows] = await connection.execute('SELECT * FROM users WHERE id = ?', [insert.insertId]);
      return rows[0];
    });

    const token = signSession(user);
    setAuthCookie(res, token);
    const csrfToken = ensureCsrfToken(req, res, true);

    await logActivity({
      userId: user.id,
      action: 'auth.setup',
      entityType: 'users',
      entityId: user.id,
      description: 'Initial super administrator account created.',
      req,
    });

    res.status(201).json({
      success: true,
      message: 'Administrator account created successfully.',
      data: { user: safeUser(user), csrfToken },
    });
  }),
);

router.post(
  '/login',
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await queryOne('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);

    // Compare against a dummy hash so unknown emails take a similar amount of time.
    const hash = user?.password_hash || DUMMY_HASH;
    const passwordMatches = await bcrypt.compare(password, hash);

    if (!user || !passwordMatches) {
      await logActivity({
        action: 'auth.login_failed',
        entityType: 'users',
        description: `Failed sign-in attempt for ${email}.`,
        req,
      });
      throw new ApiError(401, 'Email or password is incorrect.');
    }

    if (!user.is_active) {
      throw new ApiError(403, 'This account has been deactivated. Please contact the school administrator.');
    }

    await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
    user.last_login_at = new Date().toISOString();

    const token = signSession(user);
    setAuthCookie(res, token);
    const csrfToken = ensureCsrfToken(req, res, true);

    await logActivity({
      userId: user.id,
      action: 'auth.login',
      entityType: 'users',
      entityId: user.id,
      description: 'Administrator signed in.',
      req,
    });

    res.json({ success: true, message: 'Signed in successfully.', data: { user: safeUser(user), csrfToken } });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    clearAuthCookie(res);
    clearCsrfCookie(res);
    await logActivity({
      action: 'auth.logout',
      entityType: 'users',
      description: `Sign-out requested from ${clientIp(req)}.`,
      req,
    });
    res.json({ success: true, message: 'Signed out.' });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { user: safeUser(req.user) } });
  }),
);

router.post(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [req.user.id]);
    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) throw new ApiError(400, 'Your current password is incorrect.');

    const hash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [hash, req.user.id]);

    clearAuthCookie(res);
    clearCsrfCookie(res);

    await logActivity({
      userId: req.user.id,
      action: 'auth.password_changed',
      entityType: 'users',
      entityId: req.user.id,
      description: 'Administrator changed their password.',
      req,
    });

    res.json({ success: true, message: 'Password changed successfully. Please sign in again with your new password.' });
  }),
);

export default router;

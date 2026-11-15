import express from 'express';
import { withTransaction } from '../config/db.js';
import { asyncHandler, ApiError } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { settingsSchema } from '../validation/schemas.js';
import { getAllSettings, upsertSettings } from '../services/settings.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

const RESERVED_KEYS = new Set(['db_host', 'db_password', 'jwt_secret', 'admin_setup_token']);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const settings = await getAllSettings();
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=300');
    res.json({ success: true, data: { settings } });
  }),
);

router.put(
  '/',
  requireAuth,
  requireManager,
  validate(settingsSchema),
  asyncHandler(async (req, res) => {
    const supplied = req.body.settings;
    const keys = Object.keys(supplied);

    for (const key of keys) {
      if (RESERVED_KEYS.has(key) || key.startsWith('secret_') || key.startsWith('db_')) {
        throw new ApiError(400, `The setting key "${key}" is reserved.`);
      }
    }

    const serializedSize = Buffer.byteLength(JSON.stringify(supplied), 'utf8');
    if (serializedSize > 512 * 1024) {
      throw new ApiError(413, 'The content payload is too large.');
    }

    await withTransaction(async (connection) => {
      await upsertSettings(connection, supplied, req.user.id);
    });

    const settings = await getAllSettings();
    await logActivity({
      userId: req.user.id,
      action: 'settings.update',
      entityType: 'site_settings',
      description: `Updated website content: ${keys.join(', ')}.`,
      req,
    });

    res.json({ success: true, message: 'Website content saved.', data: { settings } });
  }),
);

export default router;

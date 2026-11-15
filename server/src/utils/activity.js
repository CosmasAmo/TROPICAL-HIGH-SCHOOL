import { query } from '../config/db.js';

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) return forwarded.split(',')[0].trim();
  return req.ip || req.socket?.remoteAddress || null;
}

export async function logActivity({ userId = null, action, entityType = null, entityId = null, description = null, req = null }) {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, action, entityType, entityId, description, req ? clientIp(req) : null],
    );
  } catch (error) {
    console.error('[activity] Could not record activity:', error.message);
  }
}

import express from 'express';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { eventSchema } from '../validation/schemas.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';
import { toMySqlDateTime } from '../utils/date.js';

const router = express.Router();

export function mapEvent(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    location: row.location,
    coverImageUrl: row.cover_image_url,
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const baseSelect = 'SELECT * FROM events';

async function slugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM events WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM events WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 9, maxLimit: 50 });
    const scope = ['upcoming', 'past', 'all'].includes(req.query.scope) ? req.query.scope : 'upcoming';
    const conditions = ['is_published = 1'];
    const params = [];

    if (scope === 'upcoming') conditions.push('COALESCE(ends_at, starts_at) >= NOW()');
    if (scope === 'past') conditions.push('COALESCE(ends_at, starts_at) < NOW()');

    if (req.query.q) {
      const term = `%${String(req.query.q).trim()}%`;
      conditions.push('(title LIKE ? OR summary LIKE ? OR description LIKE ?)');
      params.push(term, term, term);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const order = scope === 'past' ? 'starts_at DESC' : 'starts_at ASC';
    const [rows, countRows] = await Promise.all([
      query(`${baseSelect} ${where} ORDER BY is_featured DESC, ${order} LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) AS total FROM events ${where}`, params),
    ]);

    res.set('Cache-Control', 'no-cache');
    res.json({
      success: true,
      data: { events: rows.map(mapEvent), scope, pagination: paginationMeta(Number(countRows[0].total), page, limit) },
    });
  }),
);

router.get(
  '/admin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const conditions = [];
    const params = [];
    if (req.query.q) {
      const term = `%${String(req.query.q).trim()}%`;
      conditions.push('(title LIKE ? OR summary LIKE ?)');
      params.push(term, term);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, countRows] = await Promise.all([
      query(`${baseSelect} ${where} ORDER BY starts_at DESC LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) AS total FROM events ${where}`, params),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { events: rows.map(mapEvent), pagination: paginationMeta(Number(countRows[0].total), page, limit) } });
  }),
);

router.get(
  '/admin/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await queryOne(`${baseSelect} WHERE id = ? LIMIT 1`, [req.params.id]);
    if (!row) throw notFound('That event could not be found.');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { event: mapEvent(row) } });
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const row = await queryOne(`${baseSelect} WHERE slug = ? AND is_published = 1 LIMIT 1`, [req.params.slug]);
    if (!row) throw notFound('That event could not be found.');
    const related = await query(
      `${baseSelect} WHERE is_published = 1 AND id <> ? ORDER BY starts_at ASC LIMIT 3`,
      [row.id],
    );
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, data: { event: mapEvent(row), related: related.map(mapEvent) } });
  }),
);

router.post(
  '/',
  requireAuth,
  validate(eventSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate), 'event');
    const result = await query(
      `INSERT INTO events (title, slug, summary, description, starts_at, ends_at, location, cover_image_url, is_featured, is_published, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.title,
        slug,
        body.summary || null,
        body.description || null,
        toMySqlDateTime(body.startsAt),
        toMySqlDateTime(body.endsAt),
        body.location || null,
        body.coverImageUrl || null,
        body.isFeatured ? 1 : 0,
        body.isPublished ? 1 : 0,
        req.user.id,
      ],
    );
    const row = await queryOne(`${baseSelect} WHERE id = ?`, [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'event.create', entityType: 'events', entityId: row.id, description: `Created event "${row.title}".`, req });
    res.status(201).json({ success: true, message: 'Event created.', data: { event: mapEvent(row) } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  validate(eventSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That event could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate, existing.id), existing.slug);
    await query(
      `UPDATE events SET title = ?, slug = ?, summary = ?, description = ?, starts_at = ?, ends_at = ?,
        location = ?, cover_image_url = ?, is_featured = ?, is_published = ? WHERE id = ?`,
      [
        body.title,
        slug,
        body.summary || null,
        body.description || null,
        toMySqlDateTime(body.startsAt),
        toMySqlDateTime(body.endsAt),
        body.location || null,
        body.coverImageUrl || null,
        body.isFeatured ? 1 : 0,
        body.isPublished ? 1 : 0,
        req.params.id,
      ],
    );
    const row = await queryOne(`${baseSelect} WHERE id = ?`, [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'event.update', entityType: 'events', entityId: row.id, description: `Updated event "${row.title}".`, req });
    res.json({ success: true, message: 'Event saved.', data: { event: mapEvent(row) } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That event could not be found.');
    await query('DELETE FROM events WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'event.delete', entityType: 'events', entityId: existing.id, description: `Deleted event "${existing.title}".`, req });
    res.json({ success: true, message: 'Event removed.' });
  }),
);

export default router;

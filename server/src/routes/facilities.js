import express from 'express';
import { query, queryOne, parseJson } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { facilitySchema } from '../validation/schemas.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

export function mapFacility(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    features: parseJson(row.features, []),
    icon: row.icon,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    position: row.position,
    isPublished: Boolean(row.is_published),
    updatedAt: row.updated_at,
  };
}

async function slugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM facilities WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM facilities WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM facilities WHERE is_published = 1 ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { facilities: rows.map(mapFacility) } });
  }),
);

router.get(
  '/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM facilities ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { facilities: rows.map(mapFacility) } });
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const row = await queryOne('SELECT * FROM facilities WHERE slug = ? AND is_published = 1 LIMIT 1', [req.params.slug]);
    if (!row) throw notFound('That facility could not be found.');
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { facility: mapFacility(row) } });
  }),
);

router.post(
  '/',
  requireAuth,
  requireManager,
  validate(facilitySchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate), 'facility');
    const result = await query(
      `INSERT INTO facilities (title, slug, summary, description, features, icon, image_url, image_alt, position, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.title,
        slug,
        body.summary,
        body.description || null,
        JSON.stringify(body.features || []),
        body.icon || 'School',
        body.imageUrl || null,
        body.imageAlt || null,
        body.position || 0,
        body.isPublished ? 1 : 0,
      ],
    );
    const row = await queryOne('SELECT * FROM facilities WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'facility.create', entityType: 'facilities', entityId: row.id, description: `Created facility "${row.title}".`, req });
    res.status(201).json({ success: true, message: 'Facility created.', data: { facility: mapFacility(row) } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  requireManager,
  validate(facilitySchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That facility could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate, existing.id), existing.slug);
    await query(
      `UPDATE facilities SET title = ?, slug = ?, summary = ?, description = ?, features = ?, icon = ?,
        image_url = ?, image_alt = ?, position = ?, is_published = ? WHERE id = ?`,
      [
        body.title,
        slug,
        body.summary,
        body.description || null,
        JSON.stringify(body.features || []),
        body.icon || 'School',
        body.imageUrl || null,
        body.imageAlt || null,
        body.position || 0,
        body.isPublished ? 1 : 0,
        req.params.id,
      ],
    );
    const row = await queryOne('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'facility.update', entityType: 'facilities', entityId: row.id, description: `Updated facility "${row.title}".`, req });
    res.json({ success: true, message: 'Facility saved.', data: { facility: mapFacility(row) } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM facilities WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That facility could not be found.');
    await query('DELETE FROM facilities WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'facility.delete', entityType: 'facilities', entityId: existing.id, description: `Deleted facility "${existing.title}".`, req });
    res.json({ success: true, message: 'Facility removed.' });
  }),
);

export default router;

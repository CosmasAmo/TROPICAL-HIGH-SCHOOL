import express from 'express';
import { query, queryOne, parseJson } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { programmeSchema } from '../validation/schemas.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

export function mapProgramme(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    level: row.level,
    summary: row.summary,
    description: row.description,
    highlights: parseJson(row.highlights, []),
    duration: row.duration,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    position: row.position,
    isPublished: Boolean(row.is_published),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    updatedAt: row.updated_at,
  };
}

async function slugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM academic_programmes WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM academic_programmes WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM academic_programmes WHERE is_published = 1 ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { programmes: rows.map(mapProgramme) } });
  }),
);

router.get(
  '/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM academic_programmes ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { programmes: rows.map(mapProgramme) } });
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const row = await queryOne('SELECT * FROM academic_programmes WHERE slug = ? AND is_published = 1 LIMIT 1', [req.params.slug]);
    if (!row) throw notFound('That programme could not be found.');
    res.json({ success: true, data: { programme: mapProgramme(row) } });
  }),
);

router.post(
  '/',
  requireAuth,
  requireManager,
  validate(programmeSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate), 'programme');
    const result = await query(
      `INSERT INTO academic_programmes
        (title, slug, level, summary, description, highlights, duration, image_url, image_alt, position, is_published, seo_title, seo_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.title,
        slug,
        body.level || 'Secondary',
        body.summary,
        body.description || null,
        JSON.stringify(body.highlights || []),
        body.duration || null,
        body.imageUrl || null,
        body.imageAlt || null,
        body.position || 0,
        body.isPublished ? 1 : 0,
        body.seoTitle || null,
        body.seoDescription || null,
      ],
    );
    const row = await queryOne('SELECT * FROM academic_programmes WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'programme.create', entityType: 'academic_programmes', entityId: row.id, description: `Created programme "${row.title}".`, req });
    res.status(201).json({ success: true, message: 'Programme created.', data: { programme: mapProgramme(row) } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  requireManager,
  validate(programmeSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM academic_programmes WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That programme could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate, existing.id), existing.slug);
    await query(
      `UPDATE academic_programmes SET
        title = ?, slug = ?, level = ?, summary = ?, description = ?, highlights = ?, duration = ?,
        image_url = ?, image_alt = ?, position = ?, is_published = ?, seo_title = ?, seo_description = ?
       WHERE id = ?`,
      [
        body.title,
        slug,
        body.level || 'Secondary',
        body.summary,
        body.description || null,
        JSON.stringify(body.highlights || []),
        body.duration || null,
        body.imageUrl || null,
        body.imageAlt || null,
        body.position || 0,
        body.isPublished ? 1 : 0,
        body.seoTitle || null,
        body.seoDescription || null,
        req.params.id,
      ],
    );
    const row = await queryOne('SELECT * FROM academic_programmes WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'programme.update', entityType: 'academic_programmes', entityId: row.id, description: `Updated programme "${row.title}".`, req });
    res.json({ success: true, message: 'Programme saved.', data: { programme: mapProgramme(row) } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM academic_programmes WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That programme could not be found.');
    await query('DELETE FROM academic_programmes WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'programme.delete', entityType: 'academic_programmes', entityId: existing.id, description: `Deleted programme "${existing.title}".`, req });
    res.json({ success: true, message: 'Programme removed.' });
  }),
);

export default router;

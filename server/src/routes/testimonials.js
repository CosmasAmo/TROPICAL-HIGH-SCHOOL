import express from 'express';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { testimonialSchema } from '../validation/schemas.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

const mapTestimonial = (row) => ({
  id: row.id,
  name: row.name,
  relationship: row.relationship,
  content: row.content,
  isPublished: Boolean(row.is_published),
  position: row.position,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({ success: true, data: { testimonials: rows.map(mapTestimonial) } });
  }),
);

router.get(
  '/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM testimonials ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { testimonials: rows.map(mapTestimonial) } });
  }),
);

router.post(
  '/',
  requireAuth,
  requireManager,
  validate(testimonialSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const result = await query(
      'INSERT INTO testimonials (name, relationship, content, is_published, position) VALUES (?, ?, ?, ?, ?)',
      [body.name, body.relationship || null, body.content, body.isPublished ? 1 : 0, body.position || 0],
    );
    const row = await queryOne('SELECT * FROM testimonials WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'testimonial.create', entityType: 'testimonials', entityId: row.id, description: `Added a testimonial from ${row.name}.`, req });
    res.status(201).json({ success: true, message: 'Testimonial added.', data: { testimonial: mapTestimonial(row) } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  requireManager,
  validate(testimonialSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM testimonials WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That testimonial could not be found.');
    const body = req.body;
    await query('UPDATE testimonials SET name = ?, relationship = ?, content = ?, is_published = ?, position = ? WHERE id = ?', [
      body.name,
      body.relationship || null,
      body.content,
      body.isPublished ? 1 : 0,
      body.position || 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM testimonials WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'testimonial.update', entityType: 'testimonials', entityId: row.id, description: `Updated a testimonial from ${row.name}.`, req });
    res.json({ success: true, message: 'Testimonial saved.', data: { testimonial: mapTestimonial(row) } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM testimonials WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That testimonial could not be found.');
    await query('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'testimonial.delete', entityType: 'testimonials', entityId: existing.id, description: `Deleted a testimonial from ${existing.name}.`, req });
    res.json({ success: true, message: 'Testimonial removed.' });
  }),
);

export default router;

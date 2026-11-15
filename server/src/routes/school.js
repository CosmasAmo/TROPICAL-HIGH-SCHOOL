import express from 'express';
import { query, queryOne, parseJson } from '../config/db.js';
import { asyncHandler, notFound, ApiError } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { profileSchema } from '../validation/schemas.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

export function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    motto: row.motto,
    tagline: row.tagline,
    foundedYear: row.founded_year,
    founders: row.founders,
    location: row.location,
    district: row.district,
    region: row.region,
    country: row.country,
    schoolType: row.school_type,
    levels: row.levels,
    sections: row.sections,
    unebCentre: row.uneb_centre,
    regulator: row.regulator,
    history: row.history,
    vision: row.vision,
    mission: row.mission,
    philosophy: row.philosophy,
    objectives: parseJson(row.objectives, []),
    leadershipNote: row.leadership_note,
    logoUrl: row.logo_url,
    updatedAt: row.updated_at,
  };
}

const mapValue = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  icon: row.icon,
  position: row.position,
  isPublished: Boolean(row.is_published),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [profileRow, valueRows] = await Promise.all([
      queryOne('SELECT * FROM school_profile WHERE id = 1'),
      query('SELECT * FROM core_values WHERE is_published = 1 ORDER BY position ASC, id ASC'),
    ]);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({
      success: true,
      data: { profile: mapProfile(profileRow), coreValues: valueRows.map(mapValue) },
    });
  }),
);

router.put(
  '/',
  requireAuth,
  requireManager,
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const objectives = Array.isArray(body.objectives) ? JSON.stringify(body.objectives) : body.objectives || null;

    await query(
      `UPDATE school_profile SET
        name = ?, short_name = ?, motto = ?, tagline = ?, founded_year = ?, founders = ?,
        location = ?, district = ?, region = ?, country = ?, school_type = ?, levels = ?,
        sections = ?, uneb_centre = ?, regulator = ?, history = ?, vision = ?, mission = ?,
        philosophy = ?, objectives = ?, leadership_note = ?, logo_url = ?, updated_by = ?
       WHERE id = 1`,
      [
        body.name,
        body.shortName || 'THS',
        body.motto || '',
        body.tagline || null,
        body.foundedYear ?? null,
        body.founders || null,
        body.location || '',
        body.district || '',
        body.region || '',
        body.country || 'Uganda',
        body.schoolType || '',
        body.levels || '',
        body.sections || '',
        body.unebCentre || null,
        body.regulator || null,
        body.history || null,
        body.vision || null,
        body.mission || null,
        body.philosophy || null,
        objectives,
        body.leadershipNote || null,
        body.logoUrl || null,
        req.user.id,
      ],
    );

    const row = await queryOne('SELECT * FROM school_profile WHERE id = 1');
    await logActivity({
      userId: req.user.id,
      action: 'school.profile_update',
      entityType: 'school_profile',
      entityId: 1,
      description: 'Updated the school profile.',
      req,
    });
    res.json({ success: true, message: 'School profile saved.', data: { profile: mapProfile(row) } });
  }),
);

router.get(
  '/values/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM core_values ORDER BY position ASC, id ASC');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { values: rows.map(mapValue) } });
  }),
);

router.post(
  '/values',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const { title, description = '', icon = 'HeartHandshake', position = 0, isPublished = true } = req.body;
    if (!title || String(title).trim().length < 2) throw new ApiError(422, 'Enter a value title.');
    const result = await query(
      'INSERT INTO core_values (title, description, icon, position, is_published) VALUES (?, ?, ?, ?, ?)',
      [String(title).trim(), description, icon, Number(position) || 0, isPublished ? 1 : 0],
    );
    const row = await queryOne('SELECT * FROM core_values WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'school.value_create', entityType: 'core_values', entityId: row.id, description: `Added core value "${row.title}".`, req });
    res.status(201).json({ success: true, message: 'Core value added.', data: { value: mapValue(row) } });
  }),
);

router.put(
  '/values/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM core_values WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That core value could not be found.');
    const { title, description = '', icon = 'HeartHandshake', position = 0, isPublished = true } = req.body;
    if (!title || String(title).trim().length < 2) throw new ApiError(422, 'Enter a value title.');
    await query('UPDATE core_values SET title = ?, description = ?, icon = ?, position = ?, is_published = ? WHERE id = ?', [
      String(title).trim(),
      description,
      icon,
      Number(position) || 0,
      isPublished ? 1 : 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM core_values WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'school.value_update', entityType: 'core_values', entityId: row.id, description: `Updated core value "${row.title}".`, req });
    res.json({ success: true, message: 'Core value saved.', data: { value: mapValue(row) } });
  }),
);

router.delete(
  '/values/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM core_values WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That core value could not be found.');
    await query('DELETE FROM core_values WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'school.value_delete', entityType: 'core_values', entityId: existing.id, description: `Deleted core value "${existing.title}".`, req });
    res.json({ success: true, message: 'Core value removed.' });
  }),
);

export default router;

import express from 'express';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, notFound, ApiError } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { departmentSchema, subjectSchema } from '../validation/schemas.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

const mapDepartment = (row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description,
  position: row.position,
  isPublished: Boolean(row.is_published),
});

const mapSubject = (row) => ({
  id: row.id,
  departmentId: row.department_id,
  name: row.name,
  level: row.level,
  description: row.description,
  position: row.position,
  isPublished: Boolean(row.is_published),
});

async function loadDepartments(onlyPublished) {
  const rows = onlyPublished
    ? await query('SELECT * FROM departments WHERE is_published = 1 ORDER BY position ASC, id ASC')
    : await query('SELECT * FROM departments ORDER BY position ASC, id ASC');
  const subjects = onlyPublished
    ? await query('SELECT * FROM subjects WHERE is_published = 1 ORDER BY position ASC, id ASC')
    : await query('SELECT * FROM subjects ORDER BY position ASC, id ASC');
  return rows.map((row) => ({
    ...mapDepartment(row),
    subjects: subjects.filter((subject) => subject.department_id === row.id).map(mapSubject),
  }));
}

async function slugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM departments WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM departments WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const departments = await loadDepartments(true);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { departments } });
  }),
);

router.get(
  '/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const departments = await loadDepartments(false);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { departments } });
  }),
);

router.post(
  '/',
  requireAuth,
  requireManager,
  validate(departmentSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.name, (candidate) => slugTaken(candidate), 'department');
    const result = await query(
      'INSERT INTO departments (name, slug, description, position, is_published) VALUES (?, ?, ?, ?, ?)',
      [body.name, slug, body.description || null, body.position || 0, body.isPublished ? 1 : 0],
    );
    const row = await queryOne('SELECT * FROM departments WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'department.create', entityType: 'departments', entityId: row.id, description: `Created department "${row.name}".`, req });
    res.status(201).json({ success: true, message: 'Department created.', data: { department: { ...mapDepartment(row), subjects: [] } } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  requireManager,
  validate(departmentSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That department could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.name, (candidate) => slugTaken(candidate, existing.id), existing.slug);
    await query('UPDATE departments SET name = ?, slug = ?, description = ?, position = ?, is_published = ? WHERE id = ?', [
      body.name,
      slug,
      body.description || null,
      body.position || 0,
      body.isPublished ? 1 : 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    const subjects = await query('SELECT * FROM subjects WHERE department_id = ? ORDER BY position ASC, id ASC', [row.id]);
    await logActivity({ userId: req.user.id, action: 'department.update', entityType: 'departments', entityId: row.id, description: `Updated department "${row.name}".`, req });
    res.json({ success: true, message: 'Department saved.', data: { department: { ...mapDepartment(row), subjects: subjects.map(mapSubject) } } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That department could not be found.');
    await query('DELETE FROM departments WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'department.delete', entityType: 'departments', entityId: existing.id, description: `Deleted department "${existing.name}".`, req });
    res.json({ success: true, message: 'Department removed.' });
  }),
);

router.post(
  '/:id/subjects',
  requireAuth,
  requireManager,
  validate(subjectSchema),
  asyncHandler(async (req, res) => {
    const department = await queryOne('SELECT * FROM departments WHERE id = ?', [req.params.id]);
    if (!department) throw notFound('That department could not be found.');
    const body = req.body;
    if (Number(body.departmentId) !== Number(req.params.id)) throw new ApiError(400, 'The subject department does not match.');
    const result = await query(
      'INSERT INTO subjects (department_id, name, level, description, position, is_published) VALUES (?, ?, ?, ?, ?, ?)',
      [department.id, body.name, body.level || null, body.description || null, body.position || 0, body.isPublished ? 1 : 0],
    );
    const row = await queryOne('SELECT * FROM subjects WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'subject.create', entityType: 'subjects', entityId: row.id, description: `Added subject "${row.name}".`, req });
    res.status(201).json({ success: true, message: 'Subject added.', data: { subject: mapSubject(row) } });
  }),
);

router.put(
  '/subjects/:id',
  requireAuth,
  requireManager,
  validate(subjectSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM subjects WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That subject could not be found.');
    const body = req.body;
    await query('UPDATE subjects SET department_id = ?, name = ?, level = ?, description = ?, position = ?, is_published = ? WHERE id = ?', [
      body.departmentId,
      body.name,
      body.level || null,
      body.description || null,
      body.position || 0,
      body.isPublished ? 1 : 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM subjects WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'subject.update', entityType: 'subjects', entityId: row.id, description: `Updated subject "${row.name}".`, req });
    res.json({ success: true, message: 'Subject saved.', data: { subject: mapSubject(row) } });
  }),
);

router.delete(
  '/subjects/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM subjects WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That subject could not be found.');
    await query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'subject.delete', entityType: 'subjects', entityId: existing.id, description: `Deleted subject "${existing.name}".`, req });
    res.json({ success: true, message: 'Subject removed.' });
  }),
);

export default router;

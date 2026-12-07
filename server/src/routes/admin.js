import path from 'node:path';
import fs from 'node:fs/promises';
import express from 'express';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, ApiError, notFound } from '../utils/errors.js';
import { requireAuth, requireSuperAdmin, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { userCreateSchema, userUpdateSchema } from '../validation/schemas.js';
import { imageUpload } from '../middleware/upload.js';
import { saveImage, removeFile, publicIdFromUrl } from '../services/storage.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { logActivity } from '../utils/activity.js';
import { safeUser } from './auth.js';

const router = express.Router();
router.use(requireAuth);

const ALLOWED_FOLDERS = new Set(['school', 'news', 'gallery', 'facilities', 'programmes', 'brand']);

/* ------------------------------------------------------------------------- */
/* Dashboard                                                                  */
/* ------------------------------------------------------------------------- */

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const [newsCounts, eventCounts, otherCounts, contactCounts, admissionCounts] = await Promise.all([
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS published,
          SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) AS drafts,
          SUM(CASE WHEN is_featured = 1 THEN 1 ELSE 0 END) AS featured
         FROM news_articles`,
      ),
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_published = 1 AND COALESCE(ends_at, starts_at) >= NOW() THEN 1 ELSE 0 END) AS upcoming,
          SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) AS drafts
         FROM events`,
      ),
      query(
        `SELECT
          (SELECT COUNT(*) FROM academic_programmes) AS programmes,
          (SELECT COUNT(*) FROM facilities) AS facilities,
          (SELECT COUNT(*) FROM gallery_images) AS galleryImages,
          (SELECT COUNT(*) FROM gallery_categories) AS galleryCategories,
          (SELECT COUNT(*) FROM testimonials) AS testimonials,
          (SELECT COUNT(*) FROM testimonials WHERE is_published = 1) AS publishedTestimonials,
          (SELECT COUNT(*) FROM admission_faqs) AS faqs,
          (SELECT COUNT(*) FROM users) AS users`,
      ),
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newCount
         FROM contact_enquiries`,
      ),
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newCount,
          SUM(CASE WHEN status = 'enrolled' THEN 1 ELSE 0 END) AS enrolled
         FROM admission_enquiries`,
      ),
    ]);

    const [recentEnquiries, recentAdmissions, recentNews, recentActivity] = await Promise.all([
      query(
        `SELECT id, full_name AS fullName, email, subject, status, is_read AS isRead, created_at AS createdAt
         FROM contact_enquiries ORDER BY created_at DESC LIMIT 5`,
      ),
      query(
        `SELECT id, student_name AS studentName, parent_name AS parentName, class_level AS classLevel,
                boarding, status, is_read AS isRead, created_at AS createdAt
         FROM admission_enquiries ORDER BY created_at DESC LIMIT 5`,
      ),
      query(
        `SELECT id, title, slug, is_published AS isPublished, published_at AS publishedAt, created_at AS createdAt
         FROM news_articles ORDER BY COALESCE(published_at, created_at) DESC LIMIT 5`,
      ),
      query(
        `SELECT a.id, a.action, a.entity_type AS entityType, a.entity_id AS entityId, a.description,
                a.created_at AS createdAt, u.name AS userName
         FROM activity_logs a LEFT JOIN users u ON u.id = a.user_id
         ORDER BY a.created_at DESC LIMIT 8`,
      ),
    ]);

    const n = newsCounts[0];
    const e = eventCounts[0];
    const o = otherCounts[0];
    const c = contactCounts[0];
    const a = admissionCounts[0];

    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        news: {
          total: Number(n.total || 0),
          published: Number(n.published || 0),
          drafts: Number(n.drafts || 0),
          featured: Number(n.featured || 0),
        },
        events: {
          total: Number(e.total || 0),
          upcoming: Number(e.upcoming || 0),
          drafts: Number(e.drafts || 0),
        },
        content: {
          programmes: Number(o.programmes || 0),
          facilities: Number(o.facilities || 0),
          galleryImages: Number(o.galleryImages || 0),
          galleryCategories: Number(o.galleryCategories || 0),
          testimonials: Number(o.testimonials || 0),
          publishedTestimonials: Number(o.publishedTestimonials || 0),
          faqs: Number(o.faqs || 0),
          users: Number(o.users || 0),
        },
        contactEnquiries: {
          total: Number(c.total || 0),
          unread: Number(c.unread || 0),
          new: Number(c.newCount || 0),
        },
        admissionEnquiries: {
          total: Number(a.total || 0),
          unread: Number(a.unread || 0),
          new: Number(a.newCount || 0),
          enrolled: Number(a.enrolled || 0),
        },
        recentEnquiries,
        recentAdmissions,
        recentNews,
        recentActivity,
      },
    });
  }),
);

/* ------------------------------------------------------------------------- */
/* Administrator accounts                                                     */
/* ------------------------------------------------------------------------- */

router.get(
  '/users',
  requireSuperAdmin,
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT id, name, email, role, is_active, last_login_at, created_at, updated_at
       FROM users ORDER BY created_at ASC`,
    );
    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        users: rows.map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role,
          isActive: Boolean(row.is_active),
          lastLoginAt: row.last_login_at,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })),
      },
    });
  }),
);

router.post(
  '/users',
  requireSuperAdmin,
  validate(userCreateSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role, isActive } = req.body;
    const existing = await queryOne('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) throw new ApiError(409, 'An administrator with this email already exists.');

    const hash = await bcrypt.hash(password, 12);
    const result = await query(
      'INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, role, isActive === false ? 0 : 1],
    );
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [result.insertId]);
    await logActivity({
      userId: req.user.id,
      action: 'user.create',
      entityType: 'users',
      entityId: result.insertId,
      description: `Created administrator account for ${email} with role ${role}.`,
      req,
    });
    res.status(201).json({ success: true, message: 'Administrator created.', data: { user: safeUser(user) } });
  }),
);

router.put(
  '/users/:id',
  requireSuperAdmin,
  validate(userUpdateSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid administrator ID.');

    const existing = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That administrator could not be found.');

    const willDeactivate = req.body.isActive === false;
    const willDemote = req.body.role !== 'super_admin';
    if (id === req.user.id && (willDeactivate || willDemote)) {
      throw new ApiError(400, 'You cannot deactivate or demote your own account.');
    }

    if ((willDeactivate || willDemote) && existing.role === 'super_admin' && existing.is_active) {
      const activeSupers = await queryOne(
        "SELECT COUNT(*) AS count FROM users WHERE role = 'super_admin' AND is_active = 1 AND id <> ?",
        [id],
      );
      if (Number(activeSupers.count) === 0) {
        throw new ApiError(400, 'At least one active super administrator must remain.');
      }
    }

    const fields = ['name = ?', 'email = ?', 'role = ?', 'is_active = ?'];
    const params = [req.body.name, req.body.email, req.body.role, req.body.isActive ? 1 : 0];
    const invalidateSessions = req.body.role !== existing.role || Boolean(req.body.isActive) !== Boolean(existing.is_active);
    if (invalidateSessions) fields.push('token_version = token_version + 1');

    if (req.body.password) {
      fields.push('password_hash = ?', 'token_version = token_version + 1');
      params.push(await bcrypt.hash(req.body.password, 12));
    }

    params.push(id);
    await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);

    const updated = await queryOne('SELECT * FROM users WHERE id = ?', [id]);
    await logActivity({
      userId: req.user.id,
      action: 'user.update',
      entityType: 'users',
      entityId: id,
      description: `Updated administrator account ${existing.email}.`,
      req,
    });
    res.json({ success: true, message: 'Administrator updated.', data: { user: safeUser(updated) } });
  }),
);

router.delete(
  '/users/:id',
  requireSuperAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid administrator ID.');
    if (id === req.user.id) throw new ApiError(400, 'You cannot delete your own account.');

    const existing = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That administrator could not be found.');

    if (existing.role === 'super_admin' && existing.is_active) {
      const activeSupers = await queryOne(
        "SELECT COUNT(*) AS count FROM users WHERE role = 'super_admin' AND is_active = 1 AND id <> ?",
        [id],
      );
      if (Number(activeSupers.count) === 0) {
        throw new ApiError(400, 'At least one active super administrator must remain.');
      }
    }

    await query('DELETE FROM users WHERE id = ?', [id]);
    await logActivity({
      userId: req.user.id,
      action: 'user.delete',
      entityType: 'users',
      entityId: id,
      description: `Deleted administrator account ${existing.email}.`,
      req,
    });
    res.json({ success: true, message: 'Administrator deleted.' });
  }),
);

/* ------------------------------------------------------------------------- */
/* Activity log                                                               */
/* ------------------------------------------------------------------------- */

router.get(
  '/activity',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 25, maxLimit: 100 });
    const [rows, countRows] = await Promise.all([
      query(
        `SELECT a.id, a.action, a.entity_type AS entityType, a.entity_id AS entityId, a.description,
                a.ip_address AS ipAddress, a.created_at AS createdAt, u.name AS userName
         FROM activity_logs a LEFT JOIN users u ON u.id = a.user_id
         ORDER BY a.created_at DESC LIMIT ${limit} OFFSET ${offset}`,
      ),
      query('SELECT COUNT(*) AS total FROM activity_logs'),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: { activity: rows, pagination: paginationMeta(Number(countRows[0].total), page, limit) },
    });
  }),
);

/* ------------------------------------------------------------------------- */
/* Media library                                                              */
/* ------------------------------------------------------------------------- */

router.post(
  '/upload',
  requireAuth,
  imageUpload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'Choose an image to upload.');
    const folder = String(req.body.folder || 'school').toLowerCase();
    if (!ALLOWED_FOLDERS.has(folder)) throw new ApiError(422, 'That upload destination is not permitted.');

    const uploaded = await saveImage(req.file.buffer, folder, { maxWidth: 2400, quality: 84 });
    await logActivity({
      userId: req.user.id,
      action: 'media.upload',
      entityType: 'uploads',
      description: `Uploaded an image to ${folder}.`,
      req,
    });
    res.status(201).json({
      success: true,
      message: 'Image uploaded.',
      data: { image: { url: uploaded.url, width: uploaded.width, height: uploaded.height, size: uploaded.size } },
    });
  }),
);

router.get(
  '/media',
  asyncHandler(async (req, res) => {
    const folders = req.query.folder && ALLOWED_FOLDERS.has(String(req.query.folder))
      ? [String(req.query.folder)]
      : [...ALLOWED_FOLDERS];

    const candidateRoots = [
      env.storage.uploadDir,
      path.resolve(env.serverRoot, 'uploads'),
      path.resolve(process.cwd(), 'server/uploads'),
      path.resolve(process.cwd(), 'uploads'),
      path.resolve(process.cwd(), 'client/dist/uploads'),
    ].filter(Boolean);

    const seenKeys = new Set();
    const files = [];

    for (const folder of folders) {
      for (const root of candidateRoots) {
        const directory = path.join(root, folder);
        let entries = [];
        try {
          entries = await fs.readdir(directory, { withFileTypes: true });
        } catch {
          continue;
        }
        for (const entry of entries) {
          if (!entry.isFile()) continue;
          if (!/\.(jpe?g|png|webp|avif)$/i.test(entry.name)) continue;
          const key = `${folder}/${entry.name}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);

          try {
            const stat = await fs.stat(path.join(directory, entry.name));
            files.push({
              name: entry.name,
              folder,
              url: `${env.storage.uploadUrlPath}/${folder}/${entry.name}`,
              size: stat.size,
              modifiedAt: stat.mtime,
            });
          } catch {}
        }
      }
    }

    files.sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { files: files.slice(0, 300) } });
  }),
);

router.delete(
  '/upload',
  requireManager,
  asyncHandler(async (req, res) => {
    const url = String(req.body?.url || req.query?.url || '').trim();
    if (!url) throw new ApiError(422, 'Provide the image URL to remove.');
    const publicId = publicIdFromUrl(url);
    if (!publicId) throw new ApiError(400, 'That file does not belong to the school media library.');
    const folder = publicId.split('/')[0];
    if (!ALLOWED_FOLDERS.has(folder)) throw new ApiError(403, 'That file is protected and cannot be deleted here.');

    await removeFile(publicId);
    await logActivity({
      userId: req.user.id,
      action: 'media.delete',
      entityType: 'uploads',
      description: `Deleted the image ${publicId}.`,
      req,
    });
    res.json({ success: true, message: 'Image deleted.' });
  }),
);

export default router;

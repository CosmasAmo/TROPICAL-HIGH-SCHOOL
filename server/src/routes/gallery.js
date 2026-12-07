import express from 'express';
import { query, queryOne, withTransaction } from '../config/db.js';
import { asyncHandler, notFound, ApiError } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { galleryCategorySchema, galleryImageSchema } from '../validation/schemas.js';
import { galleryUpload } from '../middleware/upload.js';
import { saveImage, removeFile, publicIdFromUrl } from '../services/storage.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

const mapCategory = (row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description,
  position: row.position,
  isPublished: Boolean(row.is_published),
  imageCount: row.image_count === undefined ? undefined : Number(row.image_count || 0),
});

const mapImage = (row) => ({
  id: row.id,
  categoryId: row.category_id,
  category: row.category_name ? { id: row.category_id, name: row.category_name, slug: row.category_slug } : null,
  title: row.title,
  altText: row.alt_text,
  caption: row.caption,
  url: row.url,
  width: row.width,
  height: row.height,
  position: row.position,
  isPublished: Boolean(row.is_published),
  createdAt: row.created_at,
});

const imageSelect = `SELECT g.*, c.name AS category_name, c.slug AS category_slug
  FROM gallery_images g LEFT JOIN gallery_categories c ON c.id = g.category_id`;

async function categorySlugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM gallery_categories WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM gallery_categories WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

async function publishedCategories() {
  const rows = await query(
    `SELECT c.*, (SELECT COUNT(*) FROM gallery_images g WHERE g.category_id = c.id AND g.is_published = 1) AS image_count
     FROM gallery_categories c WHERE c.is_published = 1 ORDER BY c.position ASC, c.name ASC`,
  );
  return rows.map(mapCategory);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 24, maxLimit: 96 });
    const conditions = ['g.is_published = 1'];
    const params = [];

    if (req.query.category) {
      conditions.push('c.slug = ?');
      params.push(String(req.query.category));
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [rows, countRows, categories] = await Promise.all([
      query(`${imageSelect} ${where} ORDER BY g.position ASC, g.id ASC LIMIT ${limit} OFFSET ${offset}`, params),
      query(
        `SELECT COUNT(*) AS total FROM gallery_images g LEFT JOIN gallery_categories c ON c.id = g.category_id ${where}`,
        params,
      ),
      publishedCategories(),
    ]);

    res.set('Cache-Control', 'no-cache');
    res.json({
      success: true,
      data: {
        images: rows.map(mapImage),
        categories,
        pagination: paginationMeta(Number(countRows[0].total), page, limit),
      },
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, data: { categories: await publishedCategories() } });
  }),
);

router.get(
  '/admin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 36, maxLimit: 120 });
    const conditions = [];
    const params = [];
    if (req.query.category) {
      const rawCategory = String(req.query.category).trim();
      if (/^\d+$/.test(rawCategory)) {
        conditions.push('g.category_id = ?');
        params.push(Number(rawCategory));
      } else {
        conditions.push('c.slug = ?');
        params.push(rawCategory);
      }
    }
    if (req.query.q) {
      conditions.push('(g.title LIKE ? OR g.caption LIKE ?)');
      const term = `%${String(req.query.q).trim()}%`;
      params.push(term, term);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, countRows] = await Promise.all([
      query(`${imageSelect} ${where} ORDER BY g.position ASC, g.id ASC LIMIT ${limit} OFFSET ${offset}`, params),
      query(
        `SELECT COUNT(*) AS total FROM gallery_images g LEFT JOIN gallery_categories c ON c.id = g.category_id ${where}`,
        params,
      ),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { images: rows.map(mapImage), pagination: paginationMeta(Number(countRows[0].total), page, limit) } });
  }),
);

router.get(
  '/categories/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT c.*, (SELECT COUNT(*) FROM gallery_images g WHERE g.category_id = c.id) AS image_count
       FROM gallery_categories c ORDER BY c.position ASC, c.name ASC`,
    );
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { categories: rows.map(mapCategory) } });
  }),
);

router.post(
  '/categories',
  requireAuth,
  requireManager,
  validate(galleryCategorySchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.name, (candidate) => categorySlugTaken(candidate), 'gallery');
    const result = await query(
      'INSERT INTO gallery_categories (name, slug, description, position, is_published) VALUES (?, ?, ?, ?, ?)',
      [body.name, slug, body.description || null, body.position || 0, body.isPublished ? 1 : 0],
    );
    const row = await queryOne('SELECT * FROM gallery_categories WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'gallery.category_create', entityType: 'gallery_categories', entityId: row.id, description: `Created gallery category "${row.name}".`, req });
    res.status(201).json({ success: true, message: 'Gallery category created.', data: { category: mapCategory({ ...row, image_count: 0 }) } });
  }),
);

router.put(
  '/categories/:id',
  requireAuth,
  requireManager,
  validate(galleryCategorySchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM gallery_categories WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That gallery category could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.name, (candidate) => categorySlugTaken(candidate, existing.id), existing.slug);
    await query('UPDATE gallery_categories SET name = ?, slug = ?, description = ?, position = ?, is_published = ? WHERE id = ?', [
      body.name,
      slug,
      body.description || null,
      body.position || 0,
      body.isPublished ? 1 : 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM gallery_categories WHERE id = ?', [req.params.id]);
    const counts = await queryOne('SELECT COUNT(*) AS total FROM gallery_images WHERE category_id = ?', [row.id]);
    await logActivity({ userId: req.user.id, action: 'gallery.category_update', entityType: 'gallery_categories', entityId: row.id, description: `Updated gallery category "${row.name}".`, req });
    res.json({ success: true, message: 'Gallery category saved.', data: { category: mapCategory({ ...row, image_count: counts.total }) } });
  }),
);

router.delete(
  '/categories/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM gallery_categories WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That gallery category could not be found.');
    await query('DELETE FROM gallery_categories WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'gallery.category_delete', entityType: 'gallery_categories', entityId: existing.id, description: `Deleted gallery category "${existing.name}".`, req });
    res.json({ success: true, message: 'Gallery category removed. Its images remain in the gallery.' });
  }),
);

router.post(
  '/images',
  requireAuth,
  (req, res, next) => {
    if (req.is('application/json')) return next();
    return galleryUpload.array('files', 8)(req, res, next);
  },
  asyncHandler(async (req, res) => {
    if (req.body?.url) {
      const { title, altText, caption, categoryId, url, position = 0, isPublished = true } = req.body;
      if (!url || !title) throw new ApiError(400, 'Image URL and title are required.');
      const catId = categoryId ? Number(categoryId) : null;
      if (catId) {
        const cat = await queryOne('SELECT id FROM gallery_categories WHERE id = ?', [catId]);
        if (!cat) throw new ApiError(422, 'The selected gallery category does not exist.');
      }
      const result = await query(
        `INSERT INTO gallery_images (category_id, title, alt_text, caption, url, position, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          catId,
          String(title).trim(),
          altText || null,
          caption || null,
          url,
          Number(position) || 0,
          isPublished ? 1 : 0,
        ],
      );
      const row = await queryOne(`${imageSelect} WHERE g.id = ?`, [result.insertId]);
      await logActivity({ userId: req.user.id, action: 'gallery.image_create', entityType: 'gallery_images', entityId: row.id, description: `Added gallery image "${row.title}".`, req });
      return res.status(201).json({ success: true, message: 'Image added to gallery.', data: { image: mapImage(row) } });
    }

    const files = req.files || [];
    if (files.length === 0) throw new ApiError(400, 'Select at least one image to upload.');

    const categoryId = req.body.categoryId ? Number(req.body.categoryId) : null;
    if (categoryId) {
      const category = await queryOne('SELECT id FROM gallery_categories WHERE id = ?', [categoryId]);
      if (!category) throw new ApiError(422, 'The selected gallery category does not exist.');
    }

    const baseTitle = String(req.body.title || '').trim();
    const baseAlt = String(req.body.altText || '').trim();
    const caption = String(req.body.caption || '').trim();
    const isPublished = req.body.isPublished === undefined ? true : ['1', 'true', 'on'].includes(String(req.body.isPublished).toLowerCase());

    const maxRow = await queryOne('SELECT COALESCE(MAX(position), 0) AS maxPosition FROM gallery_images');
    let position = Number(maxRow.maxPosition) + 1;

    const saved = [];
    try {
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const uploaded = await saveImage(file.buffer, 'gallery', { maxWidth: 2200, quality: 84 });
        const fileLabel = file.originalname.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
        const title = baseTitle
          ? files.length > 1
            ? `${baseTitle} ${index + 1}`
            : baseTitle
          : fileLabel || `School photograph ${position + index}`;
        saved.push({
          ...uploaded,
          categoryId,
          title,
          altText: baseAlt || `${title} — Tropical High School, Idudi`,
          caption: caption || null,
          position: position + index,
          isPublished,
        });
      }
    } catch (error) {
      await Promise.all(saved.map((item) => removeFile(item.publicId)));
      throw error;
    }

    const ids = await withTransaction(async (connection) => {
      const inserted = [];
      for (const item of saved) {
        const [result] = await connection.execute(
          `INSERT INTO gallery_images (category_id, title, alt_text, caption, url, width, height, position, is_published)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.categoryId,
            item.title,
            item.altText,
            item.caption,
            item.url,
            item.width ?? null,
            item.height ?? null,
            item.position,
            item.isPublished ? 1 : 0,
          ],
        );
        inserted.push(result.insertId);
      }
      return inserted;
    });

    const images = ids.length
      ? await query(`${imageSelect} WHERE g.id IN (${ids.map(() => '?').join(', ')}) ORDER BY g.position ASC`, ids)
      : [];
    await logActivity({ userId: req.user.id, action: 'gallery.images_upload', entityType: 'gallery_images', description: `Uploaded ${saved.length} gallery image(s).`, req });
    res.status(201).json({
      success: true,
      message: `${saved.length} image${saved.length === 1 ? '' : 's'} uploaded.`,
      data: { images: images.map(mapImage) },
    });
  }),
);

router.put(
  '/images/:id',
  requireAuth,
  validate(galleryImageSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That gallery image could not be found.');
    const body = req.body;
    const nextUrl = body.url || existing.url;
    await query(
      'UPDATE gallery_images SET category_id = ?, title = ?, alt_text = ?, caption = ?, url = ?, position = ?, is_published = ? WHERE id = ?',
      [
        body.categoryId || null,
        body.title,
        body.altText || null,
        body.caption || null,
        nextUrl,
        body.position || 0,
        body.isPublished ? 1 : 0,
        req.params.id,
      ],
    );
    const row = await queryOne(`${imageSelect} WHERE g.id = ?`, [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'gallery.image_update', entityType: 'gallery_images', entityId: row.id, description: `Updated gallery image "${row.title}".`, req });
    res.json({ success: true, message: 'Image details saved.', data: { image: mapImage(row) } });
  }),
);

router.delete(
  '/images/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That gallery image could not be found.');
    await query('DELETE FROM gallery_images WHERE id = ?', [req.params.id]);
    const publicId = publicIdFromUrl(existing.url);
    if (publicId && publicId.startsWith('gallery/')) {
      const stillUsed = await queryOne('SELECT id FROM gallery_images WHERE url = ? LIMIT 1', [existing.url]);
      if (!stillUsed) {
        await removeFile(publicId);
      }
    }
    await logActivity({ userId: req.user.id, action: 'gallery.image_delete', entityType: 'gallery_images', entityId: existing.id, description: `Deleted gallery image "${existing.title}".`, req });
    res.json({ success: true, message: 'Image removed from the gallery.' });
  }),
);

export default router;

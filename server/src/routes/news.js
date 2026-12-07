import express from 'express';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { newsSchema } from '../validation/schemas.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { uniqueSlug } from '../utils/slug.js';
import { logActivity } from '../utils/activity.js';
import { toMySqlDateTime } from '../utils/date.js';

const router = express.Router();

export function mapArticle(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    categoryId: row.category_id,
    category: row.category_name ? { id: row.category_id, name: row.category_name, slug: row.category_slug } : null,
    excerpt: row.excerpt,
    content: row.content,
    coverImageUrl: row.cover_image_url,
    coverImageAlt: row.cover_image_alt,
    author: row.author,
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const baseSelect = `SELECT n.*, c.name AS category_name, c.slug AS category_slug
  FROM news_articles n LEFT JOIN news_categories c ON c.id = n.category_id`;

async function slugTaken(slug, excludeId = null) {
  const row = excludeId
    ? await queryOne('SELECT id FROM news_articles WHERE slug = ? AND id <> ? LIMIT 1', [slug, excludeId])
    : await queryOne('SELECT id FROM news_articles WHERE slug = ? LIMIT 1', [slug]);
  return Boolean(row);
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 9, maxLimit: 36 });
    const conditions = ['n.is_published = 1', '(n.published_at IS NULL OR n.published_at <= NOW())'];
    const params = [];

    if (req.query.category) {
      conditions.push('c.slug = ?');
      params.push(String(req.query.category));
    }
    if (req.query.featured === 'true') conditions.push('n.is_featured = 1');
    if (req.query.q) {
      conditions.push('(n.title LIKE ? OR n.excerpt LIKE ? OR n.content LIKE ?)');
      const term = `%${String(req.query.q).trim()}%`;
      params.push(term, term, term);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [rows, countRows] = await Promise.all([
      query(`${baseSelect} ${where} ORDER BY n.is_featured DESC, COALESCE(n.published_at, n.created_at) DESC LIMIT ${limit} OFFSET ${offset}`, params),
      query(
        `SELECT COUNT(*) AS total FROM news_articles n LEFT JOIN news_categories c ON c.id = n.category_id ${where}`,
        params,
      ),
    ]);

    res.set('Cache-Control', 'no-cache');
    res.json({
      success: true,
      data: { articles: rows.map(mapArticle), pagination: paginationMeta(Number(countRows[0].total), page, limit) },
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT c.*, (SELECT COUNT(*) FROM news_articles n WHERE n.category_id = c.id AND n.is_published = 1) AS article_count
       FROM news_categories c ORDER BY c.position ASC, c.name ASC`,
    );
    res.set('Cache-Control', 'no-cache');
    res.json({
      success: true,
      data: {
        categories: rows.map((row) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          position: row.position,
          articleCount: Number(row.article_count || 0),
        })),
      },
    });
  }),
);

router.post(
  '/categories',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(422).json({ success: false, message: 'Enter a category name.' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = await queryOne('SELECT id FROM news_categories WHERE slug = ? OR name = ?', [slug, name]);
    if (existing) return res.status(409).json({ success: false, message: 'That category already exists.' });
    const result = await query('INSERT INTO news_categories (name, slug, position) VALUES (?, ?, ?)', [name, slug, Number(req.body.position) || 0]);
    const row = await queryOne('SELECT * FROM news_categories WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'news.category_create', entityType: 'news_categories', entityId: row.id, description: `Created news category "${row.name}".`, req });
    res.status(201).json({ success: true, message: 'Category created.', data: { category: { id: row.id, name: row.name, slug: row.slug, position: row.position, articleCount: 0 } } });
  }),
);

router.put(
  '/categories/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM news_categories WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That category could not be found.');
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(422).json({ success: false, message: 'Enter a category name.' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await query('UPDATE news_categories SET name = ?, slug = ?, position = ? WHERE id = ?', [name, slug, Number(req.body.position) || 0, req.params.id]);
    const row = await queryOne('SELECT * FROM news_categories WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'news.category_update', entityType: 'news_categories', entityId: row.id, description: `Updated news category "${row.name}".`, req });
    res.json({ success: true, message: 'Category saved.', data: { category: { id: row.id, name: row.name, slug: row.slug, position: row.position } } });
  }),
);

router.delete(
  '/categories/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM news_categories WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That category could not be found.');
    await query('DELETE FROM news_categories WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'news.category_delete', entityType: 'news_categories', entityId: existing.id, description: `Deleted news category "${existing.name}".`, req });
    res.json({ success: true, message: 'Category removed.' });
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
      conditions.push('(n.title LIKE ? OR n.excerpt LIKE ?)');
      const term = `%${String(req.query.q).trim()}%`;
      params.push(term, term);
    }
    if (req.query.category) {
      conditions.push('n.category_id = ?');
      params.push(Number(req.query.category));
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, countRows] = await Promise.all([
      query(`${baseSelect} ${where} ORDER BY COALESCE(n.published_at, n.created_at) DESC LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) AS total FROM news_articles n ${where}`, params),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { articles: rows.map(mapArticle), pagination: paginationMeta(Number(countRows[0].total), page, limit) } });
  }),
);

router.get(
  '/admin/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const row = await queryOne(`${baseSelect} WHERE n.id = ? LIMIT 1`, [req.params.id]);
    if (!row) throw notFound('That article could not be found.');
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { article: mapArticle(row) } });
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const row = await queryOne(
      `${baseSelect} WHERE n.slug = ? AND n.is_published = 1 AND (n.published_at IS NULL OR n.published_at <= NOW()) LIMIT 1`,
      [req.params.slug],
    );
    if (!row) throw notFound('That article could not be found.');
    const related = await query(
      `${baseSelect} WHERE n.is_published = 1 AND n.id <> ? ORDER BY COALESCE(n.published_at, n.created_at) DESC LIMIT 3`,
      [row.id],
    );
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, data: { article: mapArticle(row), related: related.map(mapArticle) } });
  }),
);

router.post(
  '/',
  requireAuth,
  validate(newsSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate), 'article');
    const result = await query(
      `INSERT INTO news_articles
        (title, slug, category_id, excerpt, content, cover_image_url, cover_image_alt, author, is_featured, is_published, published_at, seo_title, seo_description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.title,
        slug,
        body.categoryId || null,
        body.excerpt || null,
        body.content,
        body.coverImageUrl || null,
        body.coverImageAlt || null,
        body.author || req.user.name,
        body.isFeatured ? 1 : 0,
        body.isPublished ? 1 : 0,
        toMySqlDateTime(body.publishedAt) || (body.isPublished ? toMySqlDateTime(new Date()) : null),
        body.seoTitle || null,
        body.seoDescription || null,
        req.user.id,
      ],
    );
    const row = await queryOne(`${baseSelect} WHERE n.id = ?`, [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'news.create', entityType: 'news_articles', entityId: row.id, description: `Published article "${row.title}".`, req });
    res.status(201).json({ success: true, message: 'Article saved.', data: { article: mapArticle(row) } });
  }),
);

router.put(
  '/:id',
  requireAuth,
  validate(newsSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM news_articles WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That article could not be found.');
    const body = req.body;
    const slug = await uniqueSlug(body.slug || body.title, (candidate) => slugTaken(candidate, existing.id), existing.slug);
    await query(
      `UPDATE news_articles SET
        title = ?, slug = ?, category_id = ?, excerpt = ?, content = ?, cover_image_url = ?, cover_image_alt = ?,
        author = ?, is_featured = ?, is_published = ?, published_at = ?, seo_title = ?, seo_description = ?
       WHERE id = ?`,
      [
        body.title,
        slug,
        body.categoryId || null,
        body.excerpt || null,
        body.content,
        body.coverImageUrl || null,
        body.coverImageAlt || null,
        body.author || req.user.name,
        body.isFeatured ? 1 : 0,
        body.isPublished ? 1 : 0,
        toMySqlDateTime(body.publishedAt) || toMySqlDateTime(existing.published_at) || (body.isPublished ? toMySqlDateTime(new Date()) : null),
        body.seoTitle || null,
        body.seoDescription || null,
        req.params.id,
      ],
    );
    const row = await queryOne(`${baseSelect} WHERE n.id = ?`, [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'news.update', entityType: 'news_articles', entityId: row.id, description: `Updated article "${row.title}".`, req });
    res.json({ success: true, message: 'Article saved.', data: { article: mapArticle(row) } });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM news_articles WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That article could not be found.');
    await query('DELETE FROM news_articles WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'news.delete', entityType: 'news_articles', entityId: existing.id, description: `Deleted article "${existing.title}".`, req });
    res.json({ success: true, message: 'Article removed.' });
  }),
);

export default router;

import express from 'express';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/errors.js';

const router = express.Router();

function escapeXml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function urlEntry(loc, { lastmod, changefreq = 'monthly', priority = '0.7' } = {}) {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : null,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function sitemapHandler(req, res, next) {
  try {
    const site = env.publicSiteUrl;
    const [articles, events] = await Promise.all([
      query(
        `SELECT slug, updated_at AS updatedAt FROM news_articles
         WHERE is_published = 1 AND (published_at IS NULL OR published_at <= NOW())
         ORDER BY updated_at DESC`,
      ),
      query(`SELECT slug, updated_at AS updatedAt FROM events WHERE is_published = 1 ORDER BY starts_at DESC`),
    ]);

    const entries = [
      urlEntry(`${site}/`, { changefreq: 'weekly', priority: '1.0' }),
      urlEntry(`${site}/about`, { changefreq: 'monthly', priority: '0.8' }),
      urlEntry(`${site}/academics`, { changefreq: 'monthly', priority: '0.9' }),
      urlEntry(`${site}/admissions`, { changefreq: 'weekly', priority: '0.9' }),
      urlEntry(`${site}/school-life`, { changefreq: 'monthly', priority: '0.8' }),
      urlEntry(`${site}/facilities`, { changefreq: 'monthly', priority: '0.8' }),
      urlEntry(`${site}/news`, { changefreq: 'weekly', priority: '0.8' }),
      urlEntry(`${site}/events`, { changefreq: 'weekly', priority: '0.7' }),
      urlEntry(`${site}/gallery`, { changefreq: 'weekly', priority: '0.7' }),
      urlEntry(`${site}/contact`, { changefreq: 'monthly', priority: '0.7' }),
    ];

    for (const article of articles) {
      entries.push(
        urlEntry(`${site}/news/${encodeURIComponent(article.slug)}`, {
          lastmod: article.updatedAt ? String(article.updatedAt).slice(0, 10) : undefined,
          changefreq: 'monthly',
          priority: '0.7',
        }),
      );
    }

    for (const event of events) {
      entries.push(
        urlEntry(`${site}/events/${encodeURIComponent(event.slug)}`, {
          lastmod: event.updatedAt ? String(event.updatedAt).slice(0, 10) : undefined,
          changefreq: 'monthly',
          priority: '0.6',
        }),
      );
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (error) {
    next(error);
  }
}

export async function robotsHandler(req, res) {
  const site = env.publicSiteUrl;
  res.type('text/plain');
  res.set('Cache-Control', 'public, max-age=3600');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /api/',
      'Disallow: /uploads/applications/',
      '',
      `Sitemap: ${site}/sitemap.xml`,
      '',
    ].join('\n'),
  );
}

router.get('/sitemap.xml', asyncHandler(sitemapHandler));
router.get('/robots.txt', robotsHandler);

export default router;

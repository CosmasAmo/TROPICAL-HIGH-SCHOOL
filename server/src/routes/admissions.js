import express from 'express';
import { query, queryOne, parseJson } from '../config/db.js';
import { asyncHandler, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { admissionInfoSchema, faqSchema } from '../validation/schemas.js';
import { logActivity } from '../utils/activity.js';

const router = express.Router();

const mapInfo = (row) => ({
  intro: row?.intro || '',
  requirements: parseJson(row?.requirements, []),
  procedure: parseJson(row?.application_procedure ?? row?.procedure, []),
  documents: parseJson(row?.documents, []),
  datesNote: row?.dates_note || '',
  closingNote: row?.closing_note || '',
  updatedAt: row?.updated_at || null,
});

const mapFaq = (row) => ({
  id: row.id,
  question: row.question,
  answer: row.answer,
  position: row.position,
  isPublished: Boolean(row.is_published),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [info, faqRows] = await Promise.all([
      queryOne('SELECT * FROM admission_info WHERE id = 1'),
      query('SELECT * FROM admission_faqs WHERE is_published = 1 ORDER BY position ASC, id ASC'),
    ]);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { info: mapInfo(info), faqs: faqRows.map(mapFaq) } });
  }),
);

router.get(
  '/all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [info, faqRows] = await Promise.all([
      queryOne('SELECT * FROM admission_info WHERE id = 1'),
      query('SELECT * FROM admission_faqs ORDER BY position ASC, id ASC'),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { info: mapInfo(info), faqs: faqRows.map(mapFaq) } });
  }),
);

router.put(
  '/',
  requireAuth,
  requireManager,
  validate(admissionInfoSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    await query(
      `UPDATE admission_info SET intro = ?, requirements = ?, application_procedure = ?, documents = ?, dates_note = ?, closing_note = ?, updated_by = ? WHERE id = 1`,
      [
        body.intro || null,
        JSON.stringify(body.requirements || []),
        JSON.stringify(body.procedure || []),
        JSON.stringify(body.documents || []),
        body.datesNote || null,
        body.closingNote || null,
        req.user.id,
      ],
    );
    const row = await queryOne('SELECT * FROM admission_info WHERE id = 1');
    await logActivity({ userId: req.user.id, action: 'admissions.update', entityType: 'admission_info', entityId: 1, description: 'Updated admission information.', req });
    res.json({ success: true, message: 'Admission information saved.', data: { info: mapInfo(row) } });
  }),
);

router.post(
  '/faqs',
  requireAuth,
  requireManager,
  validate(faqSchema),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const result = await query('INSERT INTO admission_faqs (question, answer, position, is_published) VALUES (?, ?, ?, ?)', [
      body.question,
      body.answer,
      body.position || 0,
      body.isPublished ? 1 : 0,
    ]);
    const row = await queryOne('SELECT * FROM admission_faqs WHERE id = ?', [result.insertId]);
    await logActivity({ userId: req.user.id, action: 'faq.create', entityType: 'admission_faqs', entityId: row.id, description: `Added admission FAQ "${row.question}".`, req });
    res.status(201).json({ success: true, message: 'FAQ added.', data: { faq: mapFaq(row) } });
  }),
);

router.put(
  '/faqs/:id',
  requireAuth,
  requireManager,
  validate(faqSchema),
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM admission_faqs WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That FAQ could not be found.');
    const body = req.body;
    await query('UPDATE admission_faqs SET question = ?, answer = ?, position = ?, is_published = ? WHERE id = ?', [
      body.question,
      body.answer,
      body.position || 0,
      body.isPublished ? 1 : 0,
      req.params.id,
    ]);
    const row = await queryOne('SELECT * FROM admission_faqs WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'faq.update', entityType: 'admission_faqs', entityId: row.id, description: `Updated admission FAQ "${row.question}".`, req });
    res.json({ success: true, message: 'FAQ saved.', data: { faq: mapFaq(row) } });
  }),
);

router.delete(
  '/faqs/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM admission_faqs WHERE id = ?', [req.params.id]);
    if (!existing) throw notFound('That FAQ could not be found.');
    await query('DELETE FROM admission_faqs WHERE id = ?', [req.params.id]);
    await logActivity({ userId: req.user.id, action: 'faq.delete', entityType: 'admission_faqs', entityId: existing.id, description: `Deleted admission FAQ "${existing.question}".`, req });
    res.json({ success: true, message: 'FAQ removed.' });
  }),
);

export default router;

import path from 'node:path';
import fs from 'node:fs/promises';
import express from 'express';
import { env } from '../config/env.js';
import { query, queryOne } from '../config/db.js';
import { asyncHandler, ApiError, notFound } from '../utils/errors.js';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  contactEnquirySchema,
  admissionEnquirySchema,
  contactStatusSchema,
  admissionStatusSchema,
} from '../validation/schemas.js';
import { enquiryLimiter } from '../middleware/rateLimit.js';
import { documentUpload } from '../middleware/upload.js';
import { saveDocument, removeFile, publicIdFromUrl } from '../services/storage.js';
import { logActivity, clientIp } from '../utils/activity.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';

const router = express.Router();

function mapContact(row) {
  return {
    id: row.id,
    reference: `THS-C-${String(row.id).padStart(5, '0')}`,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    status: row.status,
    isRead: Boolean(row.is_read),
    internalNotes: row.internal_notes,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAdmission(row) {
  return {
    id: row.id,
    reference: `THS-A-${String(row.id).padStart(5, '0')}`,
    studentName: row.student_name,
    parentName: row.parent_name,
    email: row.email,
    phone: row.phone,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    districtOfBirth: row.district_of_birth,
    classLevel: row.class_level,
    boarding: row.boarding,
    formerSchool: row.former_school,
    hearAbout: row.hear_about,
    hasDocument: Boolean(row.document_url),
    documentName: row.document_name,
    message: row.message,
    status: row.status,
    isRead: Boolean(row.is_read),
    internalNotes: row.internal_notes,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const meta = (req) => ({
  ip: clientIp(req),
  agent: String(req.get('user-agent') || '').slice(0, 255),
});

/* ------------------------------------------------------------------------- */
/* Public submissions                                                         */
/* ------------------------------------------------------------------------- */

router.post(
  '/contact',
  enquiryLimiter,
  validate(contactEnquirySchema),
  asyncHandler(async (req, res) => {
    const body = req.body;

    // Honeypot: accept silently without storing bot submissions.
    if (body.website && body.website.trim() !== '') {
      return res.status(201).json({ success: true, message: 'Thank you. Your enquiry has been received.', data: { id: null } });
    }

    const { ip, agent } = meta(req);
    const result = await query(
      `INSERT INTO contact_enquiries (full_name, email, phone, subject, message, status, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, 'new', ?, ?)`,
      [body.fullName, body.email, body.phone || null, body.subject, body.message, ip, agent],
    );

    await logActivity({
      action: 'enquiry.contact_create',
      entityType: 'contact_enquiries',
      entityId: result.insertId,
      description: `New website enquiry from ${body.fullName}.`,
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you. Your message has been received. The school office will be in touch.',
      data: { id: result.insertId, reference: `THS-C-${String(result.insertId).padStart(5, '0')}` },
    });
  }),
);

router.post(
  '/admission',
  enquiryLimiter,
  documentUpload.single('document'),
  validate(admissionEnquirySchema),
  asyncHandler(async (req, res) => {
    const body = req.body;

    if (body.website && body.website.trim() !== '') {
      return res.status(201).json({ success: true, message: 'Thank you. Your enquiry has been received.', data: { id: null } });
    }

    let savedDocument = null;
    if (req.file) {
      savedDocument = await saveDocument(req.file.buffer, 'applications', req.file.originalname);
    }

    const { ip, agent } = meta(req);

    try {
      const result = await query(
        `INSERT INTO admission_enquiries
          (student_name, parent_name, email, phone, date_of_birth, gender, district_of_birth, class_level,
           boarding, former_school, hear_about, document_url, document_name, message, status, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
        [
          body.studentName,
          body.parentName,
          body.email,
          body.phone,
          body.dateOfBirth || null,
          body.gender || null,
          body.districtOfBirth || null,
          body.classLevel,
          body.boarding,
          body.formerSchool || null,
          body.hearAbout || null,
          savedDocument?.url || null,
          req.file ? String(req.file.originalname).slice(0, 255) : null,
          body.message || null,
          ip,
          agent,
        ],
      );

      await logActivity({
        action: 'enquiry.admission_create',
        entityType: 'admission_enquiries',
        entityId: result.insertId,
        description: `New admission enquiry for ${body.studentName} (${body.classLevel}).`,
        req,
      });

      return res.status(201).json({
        success: true,
        message:
          'Thank you. Your admission enquiry has been received. The school office will contact you to discuss the next steps.',
        data: { id: result.insertId, reference: `THS-A-${String(result.insertId).padStart(5, '0')}` },
      });
    } catch (error) {
      if (savedDocument) await removeFile(savedDocument.publicId);
      throw error;
    }
  }),
);

/* ------------------------------------------------------------------------- */
/* Contact enquiry administration                                             */
/* ------------------------------------------------------------------------- */

const contactSelect = 'SELECT * FROM contact_enquiries';
const contactStatuses = ['new', 'contacted', 'in_progress', 'resolved', 'closed'];

router.get(
  '/contact',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const conditions = [];
    const params = [];

    if (req.query.status && contactStatuses.includes(req.query.status)) {
      conditions.push('status = ?');
      params.push(req.query.status);
    }
    if (req.query.unread === 'true') conditions.push('is_read = 0');
    if (req.query.search) {
      const term = `%${String(req.query.search).trim().slice(0, 120)}%`;
      conditions.push('(full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR subject LIKE ? OR message LIKE ?)');
      params.push(term, term, term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, countRows, counts] = await Promise.all([
      query(`${contactSelect} ${where} ORDER BY is_read ASC, created_at DESC LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) AS total FROM contact_enquiries ${where}`, params),
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newCount,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contacted,
          SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS inProgress,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
          SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed
         FROM contact_enquiries`,
      ),
    ]);

    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        enquiries: rows.map(mapContact),
        pagination: paginationMeta(Number(countRows[0].total), page, limit),
        counts: {
          total: Number(counts[0].total || 0),
          unread: Number(counts[0].unread || 0),
          new: Number(counts[0].newCount || 0),
          contacted: Number(counts[0].contacted || 0),
          inProgress: Number(counts[0].inProgress || 0),
          resolved: Number(counts[0].resolved || 0),
          closed: Number(counts[0].closed || 0),
        },
      },
    });
  }),
);

router.get(
  '/contact/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid enquiry ID.');
    const row = await queryOne(`${contactSelect} WHERE id = ? LIMIT 1`, [id]);
    if (!row) throw notFound('That enquiry could not be found.');

    if (!row.is_read) {
      await query('UPDATE contact_enquiries SET is_read = 1 WHERE id = ?', [id]);
      row.is_read = 1;
    }

    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { enquiry: mapContact(row) } });
  }),
);

router.put(
  '/contact/:id',
  requireAuth,
  requireManager,
  validate(contactStatusSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid enquiry ID.');
    const existing = await queryOne('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That enquiry could not be found.');

    const body = req.body;
    const fields = [];
    const params = [];
    if (body.status !== undefined) {
      fields.push('status = ?');
      params.push(body.status);
    }
    if (body.isRead !== undefined) {
      fields.push('is_read = ?');
      params.push(body.isRead ? 1 : 0);
    }
    if (body.internalNotes !== undefined) {
      fields.push('internal_notes = ?');
      params.push(body.internalNotes || null);
    }
    if (fields.length > 0) {
      params.push(id);
      await query(`UPDATE contact_enquiries SET ${fields.join(', ')} WHERE id = ?`, params);
    }

    const row = await queryOne(`${contactSelect} WHERE id = ?`, [id]);
    await logActivity({ userId: req.user.id, action: 'enquiry.contact_update', entityType: 'contact_enquiries', entityId: id, description: `Updated contact enquiry from ${existing.full_name}.`, req });
    res.json({ success: true, message: 'Enquiry updated.', data: { enquiry: mapContact(row) } });
  }),
);

router.delete(
  '/contact/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid enquiry ID.');
    const existing = await queryOne('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That enquiry could not be found.');
    await query('DELETE FROM contact_enquiries WHERE id = ?', [id]);
    await logActivity({ userId: req.user.id, action: 'enquiry.contact_delete', entityType: 'contact_enquiries', entityId: id, description: `Deleted contact enquiry from ${existing.full_name}.`, req });
    res.json({ success: true, message: 'Enquiry deleted.' });
  }),
);

/* ------------------------------------------------------------------------- */
/* Admission enquiry administration                                           */
/* ------------------------------------------------------------------------- */

const admissionSelect = 'SELECT * FROM admission_enquiries';
const admissionStatuses = ['new', 'contacted', 'application_sent', 'enrolled', 'closed'];

router.get(
  '/admission',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const conditions = [];
    const params = [];

    if (req.query.status && admissionStatuses.includes(req.query.status)) {
      conditions.push('status = ?');
      params.push(req.query.status);
    }
    if (req.query.classLevel && /^S[1-6]$/.test(req.query.classLevel)) {
      conditions.push('class_level = ?');
      params.push(req.query.classLevel);
    }
    if (req.query.boarding && ['day', 'boarding'].includes(req.query.boarding)) {
      conditions.push('boarding = ?');
      params.push(req.query.boarding);
    }
    if (req.query.unread === 'true') conditions.push('is_read = 0');
    if (req.query.search) {
      const term = `%${String(req.query.search).trim().slice(0, 120)}%`;
      conditions.push('(student_name LIKE ? OR parent_name LIKE ? OR email LIKE ? OR phone LIKE ? OR former_school LIKE ?)');
      params.push(term, term, term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, countRows, counts] = await Promise.all([
      query(`${admissionSelect} ${where} ORDER BY is_read ASC, created_at DESC LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) AS total FROM admission_enquiries ${where}`, params),
      query(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newCount,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contacted,
          SUM(CASE WHEN status = 'application_sent' THEN 1 ELSE 0 END) AS applicationSent,
          SUM(CASE WHEN status = 'enrolled' THEN 1 ELSE 0 END) AS enrolled,
          SUM(CASE WHEN boarding = 'boarding' THEN 1 ELSE 0 END) AS boarding
         FROM admission_enquiries`,
      ),
    ]);

    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        enquiries: rows.map(mapAdmission),
        pagination: paginationMeta(Number(countRows[0].total), page, limit),
        counts: {
          total: Number(counts[0].total || 0),
          unread: Number(counts[0].unread || 0),
          new: Number(counts[0].newCount || 0),
          contacted: Number(counts[0].contacted || 0),
          applicationSent: Number(counts[0].applicationSent || 0),
          enrolled: Number(counts[0].enrolled || 0),
          boarding: Number(counts[0].boarding || 0),
        },
      },
    });
  }),
);

router.get(
  '/admission/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid admission enquiry ID.');
    const row = await queryOne(`${admissionSelect} WHERE id = ? LIMIT 1`, [id]);
    if (!row) throw notFound('That admission enquiry could not be found.');

    if (!row.is_read) {
      await query('UPDATE admission_enquiries SET is_read = 1 WHERE id = ?', [id]);
      row.is_read = 1;
    }

    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data: { enquiry: mapAdmission(row) } });
  }),
);

router.get(
  '/admission/:id/document',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid admission enquiry ID.');
    const row = await queryOne('SELECT id, document_url, document_name FROM admission_enquiries WHERE id = ? LIMIT 1', [id]);
    if (!row || !row.document_url) throw notFound('No document is attached to this enquiry.');

    const publicId = publicIdFromUrl(row.document_url);
    if (!publicId || !publicId.startsWith('applications/')) throw notFound('The attached document could not be located.');

    const applicationsDir = path.resolve(env.storage.uploadDir, 'applications');
    const absolutePath = path.resolve(env.storage.uploadDir, publicId);
    if (!absolutePath.startsWith(`${applicationsDir}${path.sep}`)) {
      throw new ApiError(400, 'Invalid document path.');
    }

    try {
      await fs.access(absolutePath);
    } catch {
      throw notFound('The attached document is no longer available on the server.');
    }

    const safeName = String(row.document_name || `admission-document-${id}`)
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .slice(0, 120);
    res.set('Cache-Control', 'private, no-store');
    res.set('Content-Disposition', `attachment; filename="${safeName}"`);
    res.set('X-Content-Type-Options', 'nosniff');
    res.sendFile(absolutePath);
  }),
);

router.put(
  '/admission/:id',
  requireAuth,
  requireManager,
  validate(admissionStatusSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid admission enquiry ID.');
    const existing = await queryOne('SELECT * FROM admission_enquiries WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That admission enquiry could not be found.');

    const body = req.body;
    const fields = [];
    const params = [];
    if (body.status !== undefined) {
      fields.push('status = ?');
      params.push(body.status);
    }
    if (body.isRead !== undefined) {
      fields.push('is_read = ?');
      params.push(body.isRead ? 1 : 0);
    }
    if (body.internalNotes !== undefined) {
      fields.push('internal_notes = ?');
      params.push(body.internalNotes || null);
    }
    if (fields.length > 0) {
      params.push(id);
      await query(`UPDATE admission_enquiries SET ${fields.join(', ')} WHERE id = ?`, params);
    }

    const row = await queryOne(`${admissionSelect} WHERE id = ?`, [id]);
    await logActivity({ userId: req.user.id, action: 'enquiry.admission_update', entityType: 'admission_enquiries', entityId: id, description: `Updated admission enquiry for ${existing.student_name}.`, req });
    res.json({ success: true, message: 'Admission enquiry updated.', data: { enquiry: mapAdmission(row) } });
  }),
);

router.delete(
  '/admission/:id',
  requireAuth,
  requireManager,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid admission enquiry ID.');
    const existing = await queryOne('SELECT * FROM admission_enquiries WHERE id = ? LIMIT 1', [id]);
    if (!existing) throw notFound('That admission enquiry could not be found.');
    await query('DELETE FROM admission_enquiries WHERE id = ?', [id]);
    if (existing.document_url) await removeFile(publicIdFromUrl(existing.document_url));
    await logActivity({ userId: req.user.id, action: 'enquiry.admission_delete', entityType: 'admission_enquiries', entityId: id, description: `Deleted admission enquiry for ${existing.student_name}.`, req });
    res.json({ success: true, message: 'Admission enquiry deleted.' });
  }),
);

export default router;

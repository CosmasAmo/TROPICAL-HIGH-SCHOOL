import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/errors.js';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

const baseLimits = {
  files: 1,
  fields: 40,
  fieldSize: 1024 * 1024,
};

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { ...baseLimits, fileSize: env.storage.maxImageBytes },
  fileFilter: (req, file, callback) => {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      callback(new ApiError(400, 'Please upload a JPG, PNG, WebP or AVIF image.'));
      return;
    }
    callback(null, true);
  },
});

export const galleryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { ...baseLimits, files: Math.min(env.storage.maxFiles, 8), fileSize: env.storage.maxImageBytes },
  fileFilter: (req, file, callback) => {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      callback(new ApiError(400, 'Please upload JPG, PNG, WebP or AVIF images only.'));
      return;
    }
    callback(null, true);
  },
});

export const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { ...baseLimits, fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!DOCUMENT_TYPES.has(file.mimetype)) {
      callback(new ApiError(400, 'Please upload a PDF, JPG, PNG or WebP document.'));
      return;
    }
    callback(null, true);
  },
});

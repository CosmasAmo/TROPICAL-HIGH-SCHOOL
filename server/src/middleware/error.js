import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'An unexpected error occurred.';
  let details = error.details;

  if (error instanceof multer.MulterError) {
    status = 400;
    if (error.code === 'LIMIT_FILE_SIZE') {
      message = `The file is too large. The maximum image size is ${Math.round(env.storage.maxImageBytes / (1024 * 1024))} MB.`;
    } else if (error.code === 'LIMIT_FILE_COUNT') {
      message = `You can upload a maximum of ${env.storage.maxFiles} files at a time.`;
    } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'The upload field was not recognised. Please try again.';
    } else {
      message = `Upload failed: ${error.message}`;
    }
  }

  if (error.type === 'entity.too.large') {
    status = 413;
    message = 'The request is too large.';
  }

  if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'The request body contains invalid JSON.';
  }

  if (error.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'A record with these details already exists.';
  }

  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    message = 'This record is still referenced by other content and cannot be deleted.';
  }

  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    status = 400;
    message = 'Unexpected file field in the upload.';
  }

  if (status >= 500) {
    console.error('[error]', {
      method: req.method,
      url: req.originalUrl,
      message: error.message,
      stack: env.isProduction ? undefined : error.stack,
    });
    if (env.isProduction) {
      message = 'Something went wrong on the server. Please try again later.';
      details = undefined;
    }
  }

  res.status(status).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
  });
}

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');
const projectRoot = path.resolve(serverRoot, '..');

// Check both server/.env and root .env for deployment flexibility
const serverEnvPath = path.join(serverRoot, '.env');
const projectEnvPath = path.join(projectRoot, '.env');

if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(projectEnvPath)) {
  dotenv.config({ path: projectEnvPath });
} else {
  // If neither exists, attempt default dotenv load
  dotenv.config({ path: serverEnvPath });
}

const bool = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const num = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const required = (key, fallback) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: num(process.env.PORT, 5000),
  clientOrigins: (process.env.CLIENT_ORIGIN || 'https://tropicalhighschoolidudi.ac.ug,https://www.tropicalhighschoolidudi.ac.ug,http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  publicSiteUrl: (process.env.PUBLIC_SITE_URL || 'https://tropicalhighschoolidudi.ac.ug').replace(/\/$/, ''),
  apiPublicUrl: (process.env.API_PUBLIC_URL || 'https://tropicalhighschoolidudi.ac.ug/api').replace(/\/$/, ''),
  trustProxy: num(process.env.TRUST_PROXY, 1),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: num(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: required('DB_NAME', 'tropical_high_school'),
  },

  jwt: {
    secret: required('JWT_SECRET', 'development-only-secret-change-me'),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    cookieName: process.env.COOKIE_NAME || 'ths_session',
    cookieSecure: bool(process.env.COOKIE_SECURE, nodeEnv === 'production'),
    cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
    csrfCookieName: process.env.CSRF_COOKIE_NAME || 'ths_csrf',
  },

  adminSetupToken: process.env.ADMIN_SETUP_TOKEN || '',

  storage: {
    provider: (process.env.STORAGE_PROVIDER || 'local').toLowerCase(),
    uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || 'uploads'),
    uploadUrlPath: '/uploads',
    maxImageBytes: num(process.env.UPLOAD_MAX_IMAGE_MB, 10) * 1024 * 1024,
    maxFiles: num(process.env.UPLOAD_MAX_FILES, 8),
  },

  rateLimits: {
    login: {
      windowMs: num(process.env.LOGIN_RATE_LIMIT_WINDOW_MINUTES, 15) * 60 * 1000,
      max: num(process.env.LOGIN_RATE_LIMIT_MAX, 10),
    },
    enquiry: {
      windowMs: num(process.env.ENQUIRY_RATE_LIMIT_WINDOW_MINUTES, 60) * 60 * 1000,
      max: num(process.env.ENQUIRY_RATE_LIMIT_MAX, 6),
    },
    api: {
      windowMs: num(process.env.API_RATE_LIMIT_WINDOW_MINUTES, 15) * 60 * 1000,
      max: num(process.env.API_RATE_LIMIT_MAX, 900),
    },
  },

  serverRoot,
};

if (env.isProduction) {
  const weak = ['development-only-secret-change-me', 'replace-with-a-long-random-secret'];
  if (env.jwt.secret.length < 32 || weak.includes(env.jwt.secret)) {
    throw new Error('JWT_SECRET must be a strong random value of at least 32 characters in production.');
  }
  if (env.storage.provider === 'local') {
    console.warn('[config] STORAGE_PROVIDER=local in production. Ensure the uploads directory is persisted and backed up.');
  }
}

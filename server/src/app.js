import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { env } from './config/env.js';
import { healthCheck } from './config/db.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { requireCsrf } from './middleware/csrf.js';
import { ensureCsrfToken } from './utils/authCookies.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import schoolRoutes from './routes/school.js';
import settingsRoutes from './routes/settings.js';
import programmeRoutes from './routes/programmes.js';
import departmentRoutes from './routes/departments.js';
import admissionRoutes from './routes/admissions.js';
import newsRoutes from './routes/news.js';
import eventRoutes from './routes/events.js';
import galleryRoutes from './routes/gallery.js';
import facilityRoutes from './routes/facilities.js';
import testimonialRoutes from './routes/testimonials.js';
import enquiryRoutes from './routes/enquiries.js';
import adminRoutes from './routes/admin.js';
import seoRoutes from './routes/seo.js';

const PUBLIC_UPLOAD_FOLDERS = ['school', 'news', 'gallery', 'facilities', 'programmes', 'brand'];

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.trustProxy !== 0) app.set('trust proxy', env.trustProxy);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: env.isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
              mediaSrc: ["'self'", 'blob:', 'https:'],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              styleSrcElem: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'data:', 'https:', 'https://fonts.gstatic.com'],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
            },
          }
        : false,
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientOrigins.includes(origin)) {
          return callback(null, true);
        }
        // Allow any localhost / 127.0.0.1 port for testing and development
        try {
          const parsed = new URL(origin);
          if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
            return callback(null, true);
          }
          if (
            parsed.hostname === 'tropicalhighschoolidudi.ac.ug' ||
            parsed.hostname.endsWith('.tropicalhighschoolidudi.ac.ug')
          ) {
            return callback(null, true);
          }
        } catch {}
        return callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
      exposedHeaders: ['X-Request-Id', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
      maxAge: 86400,
    }),
  );

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  app.use((req, res, next) => {
    req.id = crypto.randomUUID();
    res.set('X-Request-Id', req.id);
    next();
  });

  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  // Resolve production client build path
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const candidateClientPaths = [
    path.resolve(__dirname, '../../client/dist'),
    path.resolve(process.cwd(), 'client/dist'),
    path.resolve(process.cwd(), '../client/dist'),
    '/home/jointacc/web/tropicalhighschoolidudi.ac.ug/nodeapp/client/dist',
    '/home/jointacc/web/tropicalhighschoolidudi.ac.ug/public_html/client/dist',
  ];
  const clientDist = candidateClientPaths.find(
    (candidate) => fs.existsSync(candidate) && fs.existsSync(path.join(candidate, 'index.html')),
  );

  const candidateUploadRoots = [
    env.storage.uploadDir,
    path.resolve(env.serverRoot, 'uploads'),
    path.resolve(process.cwd(), 'server/uploads'),
    path.resolve(process.cwd(), 'uploads'),
    clientDist ? path.join(clientDist, 'uploads') : null,
  ].filter(Boolean);

  // Uploaded images are public. Serve static uploads across candidate roots.
  for (const folder of PUBLIC_UPLOAD_FOLDERS) {
    for (const root of candidateUploadRoots) {
      const folderPath = path.join(root, folder);
      if (fs.existsSync(folderPath)) {
        app.use(
          `/uploads/${folder}`,
          express.static(folderPath, {
            maxAge: '7d',
            fallthrough: true,
            setHeaders(res) {
              res.set('Cross-Origin-Resource-Policy', 'cross-origin');
              res.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000');
            },
          }),
        );
      }
    }
  }

  // Safe fallback for /uploads/*: Check all candidate roots and return clean 404 if missing (never throw 500)
  app.get('/uploads/:folder/:file', (req, res, next) => {
    const { folder, file } = req.params;
    if (!PUBLIC_UPLOAD_FOLDERS.includes(folder)) {
      return next();
    }
    const safeName = path.basename(file);
    for (const root of candidateUploadRoots) {
      const target = path.join(root, folder, safeName);
      try {
        if (fs.existsSync(target) && fs.statSync(target).isFile()) {
          res.set('Cross-Origin-Resource-Policy', 'cross-origin');
          res.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000');
          return res.sendFile(target);
        }
      } catch {}
    }
    return res.status(404).json({
      success: false,
      message: `Image ${folder}/${safeName} not found.`,
    });
  });

  app.get('/api/health', async (req, res) => {
    try {
      await healthCheck();
      res.json({
        success: true,
        data: {
          status: 'ok',
          environment: env.nodeEnv,
          time: new Date().toISOString(),
          storage: env.storage.provider,
        },
      });
    } catch {
      res.status(503).json({ success: false, message: 'Database unavailable.' });
    }
  });

  app.use(seoRoutes);
  app.use('/api', apiLimiter);
  app.use('/api', (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') ensureCsrfToken(req, res);
    next();
  });
  app.use('/api', requireCsrf);

  app.use('/api/auth', authRoutes);
  app.use('/api/school', schoolRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/programmes', programmeRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/admissions', admissionRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/facilities', facilityRoutes);
  app.use('/api/testimonials', testimonialRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  // Serve the production client build when it exists.
  if (clientDist) {
    console.log(`[static] Serving production client build from: ${clientDist}`);
    app.use(express.static(clientDist, { maxAge: '1d', index: false }));
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api') ||
        req.path.startsWith('/uploads') ||
        req.path === '/sitemap.xml' ||
        req.path === '/robots.txt'
      ) {
        return next();
      }
      return res.sendFile(path.join(clientDist, 'index.html'));
    });
  } else {
    console.warn('[static] ⚠️ client/dist/index.html not found. Checked:', candidateClientPaths);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;

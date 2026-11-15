import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool, healthCheck } from './config/db.js';
import { ensureUploadDirs } from './services/storage.js';

async function start() {
  let connected = false;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await healthCheck();
      connected = true;
      break;
    } catch (err) {
      if (attempt < 4) {
        console.warn(`[db] Waiting for MySQL database (attempt ${attempt}/4)...`);
        await new Promise((res) => setTimeout(res, 2000));
      } else {
        throw new Error(`Database connection failed: ${err.message}. Please ensure MySQL is running (e.g. Start MySQL in XAMPP Control Panel).`);
      }
    }
  }

  await ensureUploadDirs();
  console.log(`[storage] Local upload directory: ${env.storage.uploadDir}`);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[api] Tropical High School API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`[api] Allowed frontend origins: ${env.clientOrigins.join(', ')}`);
  });

  const shutdown = async (signal) => {
    console.log(`[api] ${signal} received. Shutting down...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('[api] Failed to start:', error.message);
  process.exit(1);
});

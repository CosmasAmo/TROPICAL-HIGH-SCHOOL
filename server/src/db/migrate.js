import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');

export async function runMigrations() {
  const raw = await fs.readFile(schemaPath, 'utf8');
  const dbName = env.db.name.replaceAll('`', '``');
  const sql = raw.replaceAll('__DB_NAME__', dbName);

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    await connection.query(sql);
    await connection.query(
      `INSERT INTO \`${dbName}\`.schema_migrations (filename) VALUES ('schema.sql')
       ON DUPLICATE KEY UPDATE applied_at = applied_at`,
    );
    console.log(`[db] Schema applied to database "${env.db.name}".`);
  } finally {
    await connection.end();
  }
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  runMigrations().catch((error) => {
    console.error('[db] Migration failed:', error.message);
    process.exit(1);
  });
}

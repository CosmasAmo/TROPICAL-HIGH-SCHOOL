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

  let connection;
  try {
    // 1. Try connecting directly to the target database (standard for HestiaCP/cPanel/VPS users)
    connection = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.name,
      multipleStatements: true,
      charset: 'utf8mb4',
    });
  } catch (err) {
    // 2. If the database does not exist yet (e.g. initial local dev), connect to MySQL root and create it
    if (err.code === 'ER_BAD_DB_ERROR') {
      connection = await mysql.createConnection({
        host: env.db.host,
        port: env.db.port,
        user: env.db.user,
        password: env.db.password,
        multipleStatements: true,
        charset: 'utf8mb4',
      });
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      await connection.changeUser({ database: env.db.name });
    } else {
      console.error(`\n[db] Connection attempt details:`);
      console.error(`  - Host: ${env.db.host}:${env.db.port}`);
      console.error(`  - User: "${env.db.user}"`);
      console.error(`  - Database: "${env.db.name}"`);
      console.error(`  - Password provided: ${env.db.password ? 'YES' : 'NO (empty)'}`);
      console.error(`[db] Please verify that your .env file exists and contains the exact database credentials.\n`);
      throw err;
    }
  }

  // Remove CREATE DATABASE and USE statements when executing on an already-connected database,
  // preventing permission errors for panel users (e.g. HestiaCP jointacc_...) who lack global CREATE privilege.
  const executableSql = sql
    .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS\s+`[^`]+`[^;]*;/i, '')
    .replace(/USE\s+`[^`]+`;/i, '');

  try {
    await connection.query(executableSql);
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

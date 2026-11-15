import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

export async function resetDatabase() {
  const dbName = env.db.name.replaceAll('`', '``');
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });
  try {
    await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
    console.log(`[db] Database "${env.db.name}" dropped. Run migrate and seed to rebuild it.`);
  } finally {
    await connection.end();
  }
}

if (invokedDirectly) {
  resetDatabase().catch((error) => {
    console.error('[db] Reset failed:', error.message);
    process.exit(1);
  });
}

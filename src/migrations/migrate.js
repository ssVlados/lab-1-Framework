import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Обчислює MD5 хеш schema.sql для визначення чи потрібна міграція
const getSchemaHash = async () => {
  const sql = await fs.readFile(
    path.join(process.cwd(), 'db', 'schema.sql'),
    'utf8',
  );
  return crypto.createHash('md5').update(sql).digest('hex');
};

export const runMigration = async (fastify) => {
  const currentHash = await getSchemaHash();

  // Читаємо останній збережений хеш з таблиці migrations
  const [rows] = await fastify.mysql.query(
    'SELECT hash FROM migrations ORDER BY id DESC LIMIT 1',
  );

  const savedHash = rows.length ? rows[0].hash : null;

  // Якщо хеші співпадають - міграція не потрібна
  if (currentHash === savedHash) {
    fastify.log.info('No migration needed');
    return;
  }

  // Хеші відрізняються - попереджаємо і зберігаємо новий хеш
  fastify.log.warn('Schema changed. Migration may be required.');
  await fastify.mysql.query('INSERT INTO migrations (hash) VALUES (?)', [
    currentHash,
  ]);
  fastify.log.info('Migration hash saved');
};

// Дозволяє запускати як окремий скрипт через npm run migrate
const isMain = process.argv[1].includes('migrate.js');
if (isMain) {
  const { default: Fastify } = await import('fastify');
  const f = Fastify({ logger: true });
  await runMigration(f);
  process.exit(0);
}

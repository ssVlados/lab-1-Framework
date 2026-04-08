// Міграція як функція - може викликатись і з app.js і як окремий скрипт
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { writeAtomic } from '#utils/fileStorage';
import { StudentModel } from '../models/student.model.js';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');
const VERSION_FILE = path.join(process.cwd(), 'data', 'version.json');

// Обчислює хеш поточної моделі для визначення чи потрібна міграція
const getModelHash = () =>
  crypto.createHash('md5').update(JSON.stringify(StudentModel)).digest('hex');

export const runMigration = async (fastify) => {
  const currentHash = getModelHash();

  let savedHash = null;
  try {
    const content = await fs.readFile(VERSION_FILE, 'utf8');
    savedHash = JSON.parse(content).hash;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  // Якщо хеші співпадають - міграція не потрібна
  if (currentHash === savedHash) {
    fastify.log.info('No migration needed');
    return;
  }

  // Хеші відрізняються - попередження і продовжуємо запуск
  fastify.log.warn(
    'Data schema changed. Run "npm run migrate" to update existing files.',
  );

  try {
    const files = await fs.readdir(DATA_DIR);
    const jsonFiles = files.filter((f) => f.endsWith('.json'));

    await Promise.all(
      jsonFiles.map(async (f) => {
        const filePath = path.join(DATA_DIR, f);
        const content = await fs.readFile(filePath, 'utf8');
        const student = JSON.parse(content);
        // Додаємо відсутні поля з дефолтними значеннями з StudentModel
        const migrated = { ...StudentModel, ...student };
        await writeAtomic(filePath, migrated);
      }),
    );
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  await writeAtomic(VERSION_FILE, { hash: currentHash });
  fastify.log.info('Migration completed');
};

// Дозволяє запускати як окремий скрипт через npm run migrate
const isMain = process.argv[1].includes('migrate.js');
if (isMain) {
  const { default: Fastify } = await import('fastify');
  const f = Fastify({ logger: true });
  await runMigration(f);
  process.exit(0);
}

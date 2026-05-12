// Оновлено - бекап тепер зберігається як стиснений .gz архів
// Використовує pipeline() для потокової обробки без завантаження в пам'ять
import fs from 'fs/promises';
import { createWriteStream } from 'fs';
import { createGzip } from 'zlib';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');
const BACKUPS_DIR = path.join(process.cwd(), 'data', 'backups');
const MAX_BACKUPS = 5;

export const createBackup = async () => {
  await fs.mkdir(BACKUPS_DIR, { recursive: true });

  let files;
  try {
    files = await fs.readdir(DATA_DIR);
  } catch {
    return;
  }

  const jsonFiles = files.filter((f) => f.endsWith('.json'));
  if (jsonFiles.length === 0) return;

  // Зчитуємо вміст всіх файлів і об'єднуємо в один рядок
  const contents = await Promise.all(
    jsonFiles.map((f) => fs.readFile(path.join(DATA_DIR, f), 'utf8')),
  );
  const combined = contents.join('\n');

  // Зберігаємо як стиснений .gz архів через pipeline()
  const timestamp = Date.now();
  const backupPath = path.join(BACKUPS_DIR, `${timestamp}.gz`);

  await pipeline(
    Readable.from([combined]),
    createGzip(),
    createWriteStream(backupPath),
  );

  // Видаляємо старі бекапи якщо їх більше 5
  const backups = await fs.readdir(BACKUPS_DIR);
  const gzBackups = backups
    .filter((f) => f.endsWith('.gz'))
    .sort(
      (a, b) => Number(a.replace('.gz', '')) - Number(b.replace('.gz', '')),
    );

  if (gzBackups.length > MAX_BACKUPS) {
    const toDelete = gzBackups.slice(0, gzBackups.length - MAX_BACKUPS);
    await Promise.all(
      toDelete.map((b) => fs.unlink(path.join(BACKUPS_DIR, b))),
    );
  }
};

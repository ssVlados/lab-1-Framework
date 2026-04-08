// Утиліта для створення бекапу даних при кожному запуску сервера
// Зберігає не більше 5 останніх бекапів, старіші видаляє
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');
const BACKUPS_DIR = path.join(process.cwd(), 'data', 'backups');
const MAX_BACKUPS = 5;

export const createBackup = async () => {
  // Створюємо папку для бекапів якщо не існує
  await fs.mkdir(BACKUPS_DIR, { recursive: true });

  // Назва бекапу - timestamp поточного часу
  const timestamp = Date.now();
  const backupDir = path.join(BACKUPS_DIR, String(timestamp));
  await fs.mkdir(backupDir, { recursive: true });

  // Копіюємо всі файли з data/items/ в data/backups/{timestamp}/
  try {
    const files = await fs.readdir(DATA_DIR);
    const jsonFiles = files.filter((f) => f.endsWith('.json'));

    if (jsonFiles.length === 0) {
      // Якщо немає файлів - видаляємо порожню папку бекапу
      await fs.rm(backupDir, { recursive: true });
      return;
    }

    await Promise.all(
      jsonFiles.map((f) =>
        fs.copyFile(path.join(DATA_DIR, f), path.join(backupDir, f)),
      ),
    );
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.rm(backupDir, { recursive: true });
      return;
    }
    throw error;
  }

  // Видаляємо старі бекапи якщо їх більше 5
  const backups = await fs.readdir(BACKUPS_DIR);
  const sorted = backups.sort((a, b) => Number(a) - Number(b));

  if (sorted.length > MAX_BACKUPS) {
    const toDelete = sorted.slice(0, sorted.length - MAX_BACKUPS);
    await Promise.all(
      toDelete.map((b) =>
        fs.rm(path.join(BACKUPS_DIR, b), { recursive: true }),
      ),
    );
  }
};

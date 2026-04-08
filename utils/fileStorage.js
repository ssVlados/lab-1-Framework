// Утиліти для роботи з файловою системою
// Винесені щоб не дублювати код в репозиторії
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');

// Повертає шлях до файлу студента
export const getFilePath = (id) => path.join(DATA_DIR, `${id}.json`);

// Атомарний запис - спочатку у тимчасовий файл, потім перейменування
// Гарантує цілісність даних якщо процес завершився некоректно
export const writeAtomic = async (filePath, data) => {
  const tmp = `${filePath}.tmp`;
  const dir = path.dirname(filePath);
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmp, filePath);
  } catch (error) {
    try {
      await fs.unlink(tmp);
    } catch (unlinkError) {
      if (unlinkError.code !== 'ENOENT') {
        console.error('Failed to cleanup tmp file:', unlinkError);
      }
    }
    throw error;
  }
};

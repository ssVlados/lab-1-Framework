// Замінює роботу з масивом на роботу з файлами
// Кожен студент зберігається як окремий файл data/items/{id}.json
import fs from 'fs/promises';
import path from 'path';
import { getFilePath, writeAtomic } from '#utils/fileStorage';
import { StudentModel } from '../src/models/student.model.js';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');

// Зчитує всі файли з data/items/ і повертає масив студентів
export const findAll = async () => {
  try {
    const files = await fs.readdir(DATA_DIR);
    const students = await Promise.all(
      files
        .filter((f) => f.endsWith('.json'))
        .map(async (f) => {
          const content = await fs.readFile(path.join(DATA_DIR, f), 'utf8');
          return JSON.parse(content);
        }),
    );
    return students;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
};

// Зчитує файл data/items/{id}.json
export const findById = async (id) => {
  try {
    const content = await fs.readFile(getFilePath(id), 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};

// Створює новий файл data/items/{id}.json
// Використовує StudentModel як шаблон для дефолтних значень
export const create = async (data) => {
  const files = await fs.readdir(DATA_DIR).catch(() => []);
  const ids = files.filter((f) => f.endsWith('.json')).map((f) => parseInt(f));
  const id = ids.length > 0 ? Math.max(...ids) + 1 : 1;
  const student = { ...StudentModel, ...data, id };
  await writeAtomic(getFilePath(id), student);
  return student;
};

// Зчитує файл, вносить зміни та перезаписує через атомарний запис
export const update = async (id, data) => {
  const student = await findById(id);
  if (!student) return null;
  const updated = { ...StudentModel, ...data, id };
  await writeAtomic(getFilePath(id), updated);
  return updated;
};

// Зчитує файл, вносить часткові зміни та перезаписує через атомарний запис
export const patch = async (id, data) => {
  const student = await findById(id);
  if (!student) return null;
  const patched = { ...student, ...data, id };
  await writeAtomic(getFilePath(id), patched);
  return patched;
};

// Видаляє файл data/items/{id}.json
export const remove = async (id) => {
  try {
    await fs.unlink(getFilePath(id));
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};

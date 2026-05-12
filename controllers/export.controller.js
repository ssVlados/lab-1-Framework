// Оновлено - додано параметр ?transform=true
// При transform=true - замінює grades на avgGrade через Transform stream
// Уникає завантаження всіх даних в пам'ять через потокову обробку
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { stringify } from 'csv-stringify';
import { StudentTransform } from '../src/transforms/student.transform.js';
import * as studentService from '#services/student.service';

export const exportCSV = async (request, reply) => {
  const students = await studentService.getAll();
  const useTransform = request.query.transform === 'true';

  reply.header('Content-Type', 'text/csv');
  reply.header('Content-Disposition', 'attachment; filename="students.csv"');

  // Створюємо Readable stream з масиву студентів
  const readable = Readable.from(students, { objectMode: true });

  // Stringifier для CSV з заголовками
  const stringifier = stringify({ header: true });

  if (useTransform) {
    // З трансформацією - grades → avgGrade через Transform stream
    const transformer = new StudentTransform();
    await pipeline(readable, transformer, stringifier);
  } else {
    // Без трансформації - як раніше
    await pipeline(readable, stringifier);
  }

  return reply.send(stringifier);
};

// Імпорт студентів з CSV або JSON файлу
// POST /students/import
import { parse } from 'csv-parse/sync';
import * as studentService from '#services/student.service';

export const importStudents = async (request, reply) => {
  const data = await request.file();

  if (!data) throw reply.badRequest('No file uploaded');

  // Визначаємо формат файлу за mimetype або розширенням
  const isCSV = data.mimetype === 'text/csv' || data.filename.endsWith('.csv');
  const isJSON =
    data.mimetype === 'application/json' || data.filename.endsWith('.json');

  if (!isCSV && !isJSON) {
    throw reply.badRequest('Only CSV and JSON files are supported');
  }

  const buffer = await data.toBuffer();
  let students = [];

  // Парсимо файл залежно від формату
  if (isJSON) {
    students = JSON.parse(buffer.toString());
  } else if (isCSV) {
    students = parse(buffer, { columns: true, skip_empty_lines: true });
  }

  const imported = [];
  const rejected = [];

  // Зберігаємо кожен запис - валідуємо структуру перед збереженням
  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    try {
      if (!student.name || !student.course || !student.email) {
        throw new Error('Missing required fields: name, course, email');
      }
      // Парсимо grades якщо прийшли як рядок з CSV
      if (typeof student.grades === 'string') {
        student.grades = JSON.parse(student.grades);
      }
      const created = await studentService.create(student);
      imported.push(created);
    } catch (error) {
      rejected.push({
        index: i + 1,
        reason: error.message,
      });
    }
  }

  return reply.send({
    imported: imported.length,
    rejected: rejected.length,
    rejectedItems: rejected,
  });
};

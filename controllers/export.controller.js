// Експорт всіх студентів у CSV формат
// GET /students/export
import { stringify } from 'csv-stringify/sync';
import * as studentService from '#services/student.service';

export const exportCSV = async (request, reply) => {
  const students = await studentService.getAll();

  // Формуємо повний URL для поля image
  const rows = students.map((s) => ({
    ...s,
    image: s.image
      ? `${request.protocol}://${request.hostname}${s.image}`
      : null,
  }));

  // Генеруємо CSV з заголовками
  const csv = stringify(rows, { header: true });

  // Встановлюємо заголовок для завантаження файлу
  reply.header('Content-Type', 'text/csv');
  reply.header('Content-Disposition', 'attachment; filename="students.csv"');
  return reply.send(csv);
};

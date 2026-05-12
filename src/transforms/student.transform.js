// Transform stream для варіанту 4 - Students
// Замінює масив grades на avgGrade: number
// objectMode: true - працює з JS об'єктами а не Buffer
import { Transform } from 'stream';

export class StudentTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(student, encoding, callback) {
    const grades = student.grades || [];
    // Рахуємо середню оцінку
    const avgGrade =
      grades.length > 0
        ? grades.reduce((sum, g) => sum + g, 0) / grades.length
        : 0;

    // Видаляємо grades і додаємо avgGrade
    const transformed = { ...student };
    delete transformed.grades;
    callback(null, {
      ...transformed,
      avgGrade: Math.round(avgGrade * 100) / 100,
    });
  }
}

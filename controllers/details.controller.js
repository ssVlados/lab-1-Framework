// Ендпоінт GET /api/v1/students/:id/details
// Об'єднує дані студента з даними курсу з json-server
// При недоступності json-server повертає graceful degradation
import * as studentService from '#services/student.service';
import { fetchWithRetry } from '#utils/fetchWithRetry';
import { MESSAGES } from '#constants/messages';
import { getImageUrl } from '#utils/imageUrl';

const EXTERNAL_URL = 'http://localhost:3001/courses';

export const getDetails = async (request, reply) => {
  const student = await studentService.getById(request.params.id);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);

  let courseData = null;

  try {
    // Отримуємо курси з json-server з retry та кешуванням
    const courses = await fetchWithRetry(EXTERNAL_URL);
    // Знаходимо курс студента за номером курсу
    courseData = courses.find((c) => c.id === student.course) || null;
  } catch {
    // Graceful degradation - повертаємо дані студента без даних курсу
    request.log.warn('External service unavailable, returning partial data');
  }

  return reply.send({
    ...student,
    image: getImageUrl(request, student.image),
    // Якщо json-server недоступний - courseData буде null
    courseDetails: courseData,
  });
};

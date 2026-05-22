import * as studentService from '#services/student.service';
import { makeFetchWithRetry } from '#utils/fetchWithRetry';
import { MESSAGES } from '#constants/messages';
import { getImageUrl } from '#utils/imageUrl';

const EXTERNAL_URL = 'http://localhost:3001/courses';

export const getDetails = async (request, reply) => {
  const student = await studentService.getById(request.params.id);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);

  let courseData = null;
  try {
    const fetchWithRetry = makeFetchWithRetry(request.server.redis);
    const courses = await fetchWithRetry(EXTERNAL_URL);
    courseData = courses.find((c) => c.id === student.course) || null;
  } catch {
    request.log.warn('External service unavailable, returning partial data');
  }

  return reply.send({
    ...student,
    image: getImageUrl(request, student.image),
    courseDetails: courseData,
  });
};

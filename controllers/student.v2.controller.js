// Контролер v2 - GET /students з пагінацією
import * as studentService from '#services/student.service';
import { getImageUrl } from '#utils/imageUrl';

export const getAllPaginated = async (request, reply) => {
  const { page = 1, limit = 10 } = request.query;
  const all = await studentService.getAll();

  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = all.slice(start, start + limit).map((s) => ({
    ...s,
    image: getImageUrl(request, s.image),
  }));

  return reply.send({
    data,
    meta: { total, page, limit, totalPages },
  });
};

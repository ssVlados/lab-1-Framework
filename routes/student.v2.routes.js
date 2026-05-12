// Нова версія маршруту GET /students з підтримкою пагінації
// /api/v1/students залишається без змін
import { getAllPaginated } from '#controllers/student.v2.controller';

export async function studentV2Routes(fastify) {
  fastify.get(
    '/students',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1, default: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
          },
          additionalProperties: false,
        },
        response: {
          200: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: 'Student#' },
              },
              meta: {
                type: 'object',
                properties: {
                  total: { type: 'integer' },
                  page: { type: 'integer' },
                  limit: { type: 'integer' },
                  totalPages: { type: 'integer' },
                },
              },
            },
          },
        },
      },
    },
    getAllPaginated,
  );
}

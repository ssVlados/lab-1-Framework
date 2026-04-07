// Переписано з нативного http роутингу на Fastify plugin system
// Замість ручного парсингу req.method/path - декларативні маршрути Fastify
import {
  getAll,
  getById,
  create,
  update,
  patch,
} from '#controllers/student.controller';

export async function studentRoutes(fastify) {
  fastify.get(
    '/students',
    {
      schema: {
        // Замінює validateQuery з AJV - нативна валідація Fastify
        querystring: {
          type: 'object',
          properties: {
            course: { type: 'number' },
            limit: { type: 'integer' },
          },
          additionalProperties: false,
        },
        response: {
          200: {
            type: 'array',
            items: { $ref: 'Student#' },
          },
        },
      },
    },
    getAll,
  );

  fastify.get(
    '/students/:id',
    {
      schema: {
        // Замінює validateParams з AJV
        params: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
          },
        },
        response: {
          200: { $ref: 'Student#' },
        },
      },
    },
    getById,
  );

  fastify.post(
    '/students',
    {
      schema: {
        // Замінює validateBody з AJV - нативна валідація тіла запиту
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            grades: { type: 'array', items: { type: 'number' } },
            course: { type: 'number' },
          },
          required: ['name', 'grades', 'course'],
          additionalProperties: false,
        },
        response: {
          201: { $ref: 'Student#' },
        },
      },
    },
    create,
  );

  fastify.put(
    '/students/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
          },
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            grades: { type: 'array', items: { type: 'number' } },
            course: { type: 'number' },
          },
          required: ['name', 'grades', 'course'],
          additionalProperties: false,
        },
        response: {
          200: { $ref: 'Student#' },
        },
      },
    },
    update,
  );

  fastify.patch(
    '/students/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
          },
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            grades: { type: 'array', items: { type: 'number' } },
            course: { type: 'number' },
          },
          additionalProperties: false,
        },
        response: {
          200: { $ref: 'Student#' },
        },
      },
    },
    patch,
  );
}

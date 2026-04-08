// Додано маршрут завантаження зображення POST /students/:id/image
import {
  getAll,
  getById,
  create,
  update,
  patch,
  remove,
} from '#controllers/student.controller';
import { exportCSV } from '#controllers/export.controller';
import { importStudents } from '#controllers/import.controller';
import { uploadImage } from '#controllers/image.controller';

export async function studentRoutes(fastify) {
  fastify.get(
    '/students',
    {
      schema: {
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

  // Має бути ПЕРЕД /students/:id
  fastify.get('/students/export', exportCSV);
  fastify.post('/students/import', importStudents);

  fastify.get(
    '/students/:id',
    {
      schema: {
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
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            grades: { type: 'array', items: { type: 'number' } },
            course: { type: 'number' },
            email: { type: 'string' },
          },
          required: ['name', 'grades', 'course', 'email'],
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
            email: { type: 'string' },
          },
          required: ['name', 'grades', 'course', 'email'],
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
            email: { type: 'string' },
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

  fastify.delete(
    '/students/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
          },
        },
        response: {
          204: { type: 'null' },
        },
      },
    },
    remove,
  );

  // Завантаження зображення для студента
  fastify.post('/students/:id/image', uploadImage);
}

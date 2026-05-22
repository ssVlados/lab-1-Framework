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
import { getDetails } from '#controllers/details.controller';
import { streamStudents } from '#controllers/stream.controller';

export async function studentRoutes(fastify) {
  // GET - публічні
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

  fastify.get('/students/export', exportCSV);
  fastify.post('/students/import', importStudents);
  fastify.get('/students/stream', streamStudents);

  fastify.get(
    '/students/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          200: { $ref: 'Student#' },
        },
      },
    },
    getById,
  );

  fastify.get(
    '/students/:id/details',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
      },
    },
    getDetails,
  );

  // POST, PUT, PATCH, DELETE - захищені
  fastify.post(
    '/students',
    {
      onRequest: [fastify.authenticate],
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
      onRequest: [fastify.authenticate],
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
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
      onRequest: [fastify.authenticate],
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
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
      onRequest: [fastify.authenticate],
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          204: { type: 'null' },
        },
      },
    },
    remove,
  );

  fastify.post('/students/:id/image', uploadImage);
}

import Fastify from 'fastify';
import fastifyEnv from '@fastify/env';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import path from 'path';

import { studentRoutes } from '#routes/student.routes';
import { studentV2Routes } from '#routes/student.v2.routes';
import { githubV1Routes, githubV2Routes } from '#routes/github.routes';
import { healthRoutes } from '#routes/health.routes';
import { envSchema } from '#schemas/env.schema';
import { errorHandler } from '#utils/errorHandler';
import { studentSchema } from '#schemas/student.schema';
import { createBackup } from '#utils/backup';
import { runMigration } from './src/migrations/migrate.js';

// eslint-disable-next-line no-restricted-syntax
const NODE_ENV = process.env.NODE_ENV || 'development';

export const buildApp = async () => {
  const fastify = Fastify({
    logger: {
      level: NODE_ENV === 'production' ? 'error' : 'info',
      transport:
        NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
    },
  });

  // 1. Валідація змінних середовища
  await fastify.register(fastifyEnv, { schema: envSchema, dotenv: true });

  // 2. Захисні HTTP заголовки
  await fastify.register(helmet, { global: true });

  // 3. CORS
  await fastify.register(cors, {
    origin: NODE_ENV === 'production' ? 'https://example.com' : '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  // 4. Sensible
  await fastify.register(sensible);

  // 5. Multipart
  await fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  // 6. Статичні файли
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
  });

  // 7. Rate limiting - глобальне обмеження 100 запитів на хвилину
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // 8. Swagger документація
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Students API',
        description: 'API для управління студентами',
        version: '1.0.0',
      },
    },
  });

  // 9. Swagger UI - доступний за адресою /docs
  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
  });

  // 10. Схема Student
  fastify.addSchema(studentSchema);

  // 11. Централізована обробка помилок
  fastify.setErrorHandler(errorHandler);

  // 12. Маршрути v1
  await fastify.register(studentRoutes, { prefix: '/api/v1' });

  // 13. Маршрути v2 - з пагінацією
  await fastify.register(studentV2Routes, { prefix: '/api/v2' });

  // 14. GitHub маршрути v1 і v2
  await fastify.register(githubV1Routes, { prefix: '/api/v1' });
  await fastify.register(githubV2Routes, { prefix: '/api/v2' });

  // 15. Health маршрути
  await fastify.register(healthRoutes);

  // 16. Бекап при запуску
  await createBackup();
  fastify.log.info('Backup created');

  // 17. Міграція даних
  await runMigration(fastify);

  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Server closed');
  });

  return fastify;
};

import Fastify from 'fastify';
import fastifyEnv from '@fastify/env';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import path from 'path';

import { studentRoutes } from '#routes/student.routes';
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

  // 2. Захисні HTTP заголовки для всіх маршрутів
  await fastify.register(helmet, { global: true });

  // 3. CORS заголовки
  await fastify.register(cors, {
    origin: NODE_ENV === 'production' ? 'https://example.com' : '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  // 4. Додає reply.notFound(), reply.badRequest() тощо
  await fastify.register(sensible);

  // 5. Підтримка завантаження файлів через multipart/form-data
  await fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  });

  // 6. Роздача статичних файлів з папки uploads/
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
  });

  // 7. Реєструємо схему Student для використання через $ref у маршрутах
  fastify.addSchema(studentSchema);

  // 8. Централізована обробка помилок
  fastify.setErrorHandler(errorHandler);

  // 9. Маршрути студентів
  await fastify.register(studentRoutes);

  // 10. Маршрути health
  await fastify.register(healthRoutes);

  // 11. Бекап при кожному запуску сервера
  await createBackup();
  fastify.log.info('Backup created');

  // 12. Міграція даних при запуску
  await runMigration(fastify);

  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Server closed');
  });

  return fastify;
};

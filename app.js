import Fastify from 'fastify';
import fastifyEnv from '@fastify/env';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';

import { studentRoutes } from '#routes/student.routes';
import { healthRoutes } from '#routes/health.routes';
import { envSchema } from '#schemas/env.schema';
import { errorHandler } from '#utils/errorHandler';
import { studentSchema } from '#schemas/student.schema';

// process.env використовується ЛИШЕ тут, до реєстрації @fastify/env
// далі скрізь використовуємо fastify.config
// eslint-disable-next-line no-restricted-syntax
const NODE_ENV = process.env.NODE_ENV || 'development';

export const buildApp = async () => {
  // Замість http.createServer() - Fastify екземпляр з вбудованим pino логером
  const fastify = Fastify({
    logger: {
      level: NODE_ENV === 'production' ? 'error' : 'info',
      // pino-pretty лише для розробки - читабельний вивід
      transport:
        NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
    },
  });

  // 1. Замінює config.js - валідація змінних середовища через JSON Schema
  await fastify.register(fastifyEnv, { schema: envSchema, dotenv: true });

  // 2. Захисні HTTP заголовки для всіх маршрутів
  await fastify.register(helmet, { global: true });

  // 3. CORS заголовки - дозволяє браузерам робити запити до API
  await fastify.register(cors, {
    origin: NODE_ENV === 'production' ? 'https://example.com' : '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  // 4. Додає reply.notFound(), reply.badRequest() тощо
  await fastify.register(sensible);

  // 5. Реєструємо схему Student для використання через $ref у маршрутах
  fastify.addSchema(studentSchema);

  // 6. Централізована обробка помилок
  fastify.setErrorHandler(errorHandler);

  // 7. Маршрути студентів - реєструються останніми
  await fastify.register(studentRoutes);

  // 8. Маршрути health - публічний і закритий
  await fastify.register(healthRoutes);

  // Хук для логування при закритті сервера
  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Server closed');
  });

  return fastify;
};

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
import websocket from '@fastify/websocket';
import fastifyCookie from '@fastify/cookie';
import fastifyJwt from '@fastify/jwt';
import path from 'path';
import { backupRoutes } from '#routes/backup.routes';
import { studentRoutes } from '#routes/student.routes';
import { studentV2Routes } from '#routes/student.v2.routes';
import { githubV1Routes, githubV2Routes } from '#routes/github.routes';
import { healthRoutes } from '#routes/health.routes';
import { wsRoutes } from '#routes/ws.routes';
import { authRoutes } from './routes/auth.routes.js';
import { envSchema } from '#schemas/env.schema';
import { errorHandler } from '#utils/errorHandler';
import { studentSchema } from '#schemas/student.schema';
import { createBackup } from '#utils/backup';
import { runMigration } from './src/migrations/migrate.js';
import mysqlPlugin from './db/mysql.js';
import drizzlePlugin from './db/drizzle.js';
import redisPlugin from './db/redis.js';
import { init as initStudentService } from '#services/student.service';

// eslint-disable-next-line no-restricted-syntax
const NODE_ENV = process.env.NODE_ENV || 'development';

export const buildApp = async () => {
  const fastify = Fastify({
    logger: {
      level: NODE_ENV === 'production' ? 'error' : 'info',
      transport:
        NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  });

  // 1. Валідація змінних середовища
  await fastify.register(fastifyEnv, { schema: envSchema, dotenv: true });

  // 2. MySQL
  await fastify.register(mysqlPlugin);

  // 3. Drizzle ORM поверх MySQL пулу
  await fastify.register(drizzlePlugin);

  // 4. Redis - до rate-limit!
  await fastify.register(redisPlugin);

  // 5. Ініціалізація сервісу з DI
  initStudentService(fastify.drizzle, fastify.redis);

  // 6. Cookie
  await fastify.register(fastifyCookie);

  // 7. JWT з blacklist перевіркою
  await fastify.register(fastifyJwt, {
    secret: fastify.config.JWT_SECRET,
    sign: { expiresIn: '15m' },
    trusted: async (request, decodedToken) => {
      if (!decodedToken.jti) return true;
      const isBlacklisted = await fastify.redis.get(
        `blacklist:${decodedToken.jti}`,
      );
      return !isBlacklisted;
    },
  });

  // 8. Декоратор verifyJwt
  fastify.decorate('verifyJwt', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ error: 'Unauthorized' });
    }
  });

  // 9. Захисні HTTP заголовки
  await fastify.register(helmet, {
    global: true,
    contentSecurityPolicy: false,
  });

  // 10. CORS
  await fastify.register(cors, {
    origin: NODE_ENV === 'production' ? 'https://example.com' : '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  // 11. Sensible
  await fastify.register(sensible);

  // 12. Multipart
  await fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  // 13. Статичні файли
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
  });

  // 14. Rate limiting з Redis store
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    redis: fastify.redis,
  });

  // 15. Swagger
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Students API',
        description: 'API для управління студентами',
        version: '1.0.0',
      },
    },
  });

  // 16. Swagger UI
  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
  });

  // 17. WebSocket підтримка
  await fastify.register(websocket);

  // 18. Схема Student
  fastify.addSchema(studentSchema);

  // 19. Централізована обробка помилок
  fastify.setErrorHandler(errorHandler);

  // 20. Auth маршрути
  await fastify.register(authRoutes, { prefix: '/api/v1' });

  // 21. Маршрути v1
  await fastify.register(studentRoutes, { prefix: '/api/v1' });

  // 22. Маршрути v2
  await fastify.register(studentV2Routes, { prefix: '/api/v2' });

  // 23. GitHub маршрути
  await fastify.register(githubV1Routes, { prefix: '/api/v1' });
  await fastify.register(githubV2Routes, { prefix: '/api/v2' });

  // 24. Health маршрути
  await fastify.register(healthRoutes);

  // 25. Backup маршрут
  await fastify.register(backupRoutes, { prefix: '/api/v1' });

  // 26. WebSocket маршрути
  await fastify.register(wsRoutes);

  // 27. Бекап при запуску
  await createBackup();
  fastify.log.info('Backup created');

  // 28. Міграція даних
  await runMigration(fastify);

  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Server closed');
  });

  return fastify;
};

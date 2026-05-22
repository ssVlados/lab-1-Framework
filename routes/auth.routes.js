import { makeAuthService } from '../services/auth.service.js';
import { randomUUID } from 'node:crypto';

export async function authRoutes(fastify) {
  const authService = makeAuthService(fastify.drizzle);

  // POST /auth/register
  fastify.post(
    '/auth/register',
    {
      schema: {
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
          },
          required: ['email', 'password'],
          additionalProperties: false,
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              email: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const user = await authService.register(request.body);
      if (!user) return reply.code(409).send({ error: 'Email already exists' });
      return reply.code(201).send(user);
    },
  );

  // POST /auth/login
  fastify.post(
    '/auth/login',
    {
      schema: {
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
          required: ['email', 'password'],
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
      const user = await authService.login(request.body);
      if (!user) return reply.code(401).send({ error: 'Invalid credentials' });

      // Генеруємо access token з jti
      const accessToken = await reply.jwtSign(
        { sub: user.id, email: user.email, jti: randomUUID() },
        { expiresIn: '15m' },
      );

      // Генеруємо refresh token
      const refreshToken = await reply.jwtSign(
        { sub: user.id },
        { expiresIn: '7d' },
      );

      // Зберігаємо refresh token в Redis на 7 днів
      await fastify.redis.set(`refresh:${user.id}`, refreshToken, 'EX', 604800);

      // Refresh token в httpOnly cookie
      reply.setCookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: fastify.config.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api/v1/auth/refresh',
      });

      return reply.send({ accessToken });
    },
  );

  // POST /auth/refresh
  fastify.post('/auth/refresh', async (request, reply) => {
    const refreshToken = request.cookies?.refreshToken;
    if (!refreshToken)
      return reply.code(401).send({ error: 'No refresh token' });

    try {
      const decoded = fastify.jwt.verify(refreshToken);
      const stored = await fastify.redis.get(`refresh:${decoded.sub}`);
      if (!stored || stored !== refreshToken) {
        return reply.code(401).send({ error: 'Invalid refresh token' });
      }

      const accessToken = await reply.jwtSign(
        { sub: decoded.sub, jti: randomUUID() },
        { expiresIn: '15m' },
      );

      return reply.send({ accessToken });
    } catch {
      return reply.code(401).send({ error: 'Invalid refresh token' });
    }
  });

  // POST /auth/logout
  fastify.post(
    '/auth/logout',
    {
      onRequest: [fastify.verifyJwt],
    },
    async (request, reply) => {
      const { jti, exp, sub } = request.user;
      const currentTime = Math.floor(Date.now() / 1000);

      // Додаємо access token до blacklist
      if (jti && exp > currentTime) {
        const ttl = exp - currentTime;
        await fastify.redis.set(`blacklist:${jti}`, '1', 'EX', ttl);
      }

      // Видаляємо refresh token з Redis
      await fastify.redis.del(`refresh:${sub}`);

      return reply.code(204).send();
    },
  );
}

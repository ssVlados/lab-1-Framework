import { makeAuthService } from '../services/auth.service.js';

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
      request.session.userId = user.id;
      return reply.send({ success: true });
    },
  );

  // POST /auth/logout
  fastify.post(
    '/auth/logout',
    {
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      await request.session.destroy();
      return reply.code(204).send();
    },
  );
}

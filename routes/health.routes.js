// Новий файл - розділяє /health на два ендпоінти
// /health - публічний
// /health/details - закритий, захищений onRequest хуком з перевіркою x-api-key
export async function healthRoutes(fastify) {
  // Публічний ендпоінт - повертає лише статус
  fastify.get(
    '/health',
    {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      return reply.send({ status: 'ok' });
    },
  );

  // Закритий ендпоінт - захищений локальним onRequest хуком
  // Повертає детальну інформацію про сервер
  fastify.get(
    '/health/details',
    {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              pid: { type: 'integer' },
              nodeVersion: { type: 'string' },
              platform: { type: 'string' },
              uptime: { type: 'number' },
              memoryUsage: {
                type: 'object',
                properties: {
                  rss: { type: 'integer' },
                  heapTotal: { type: 'integer' },
                  heapUsed: { type: 'integer' },
                  external: { type: 'integer' },
                },
              },
            },
          },
        },
      },
      // Локальний хук - виконується лише для цього маршруту
      // Перевіряє x-api-key заголовок перед обробкою запиту
      onRequest: async (request, reply) => {
        if (request.headers['x-api-key'] !== fastify.config.ADMIN_API_KEY) {
          throw reply.unauthorized('Invalid or missing API key');
        }
      },
    },
    async (request, reply) => {
      return reply.send({
        pid: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
      });
    },
  );
}

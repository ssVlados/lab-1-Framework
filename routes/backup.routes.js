// Маршрут для отримання backup файлу
// Захищений onRequest хуком з перевіркою x-api-key
import { getBackup } from '#controllers/backup.controller';

export async function backupRoutes(fastify) {
  fastify.get(
    '/backups/:timestamp',
    {
      onRequest: async (request, reply) => {
        if (request.headers['x-api-key'] !== fastify.config.ADMIN_API_KEY) {
          throw reply.unauthorized('Invalid or missing API key');
        }
      },
      schema: {
        params: {
          type: 'object',
          properties: {
            timestamp: { type: 'string' },
          },
        },
      },
    },
    getBackup,
  );
}

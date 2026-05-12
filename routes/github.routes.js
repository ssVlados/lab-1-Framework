// Маршрути для GitHub API інтеграції
// v1 - REST API, v2 - GraphQL API
import { sharedReposV1, sharedReposV2 } from '#controllers/github.controller';

export async function githubV1Routes(fastify) {
  fastify.get(
    '/github/shared-repos',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            repo: { type: 'string' },
          },
          required: ['repo'],
        },
      },
    },
    sharedReposV1,
  );
}

export async function githubV2Routes(fastify) {
  fastify.get(
    '/github/shared-repos',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            repo: { type: 'string' },
          },
          required: ['repo'],
        },
      },
    },
    sharedReposV2,
  );
}

// Замінює config.js - декларативна валідація змінних середовища
// через JSON Schema замість ручного парсингу .env і AJV
// Додано ADMIN_API_KEY для захисту /health/details
// Додано GITHUB_TOKEN для GitHub API інтеграції
export const envSchema = {
  type: 'object',
  properties: {
    HOSTNAME: { type: 'string' },
    PORT: { type: 'string' },
    NODE_ENV: { type: 'string', enum: ['development', 'production'] },
    ADMIN_API_KEY: { type: 'string' },
    GITHUB_TOKEN: { type: 'string' },
  },
  required: ['HOSTNAME', 'PORT', 'ADMIN_API_KEY', 'GITHUB_TOKEN'],
};

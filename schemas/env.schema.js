// Замінює config.js - декларативна валідація змінних середовища
// через JSON Schema замість ручного парсингу .env і AJV
// Додано ADMIN_API_KEY для захисту /health/details (пункт 8)
export const envSchema = {
  type: 'object',
  properties: {
    HOSTNAME: { type: 'string' },
    PORT: { type: 'string' },
    NODE_ENV: { type: 'string', enum: ['development', 'production'] },
    ADMIN_API_KEY: { type: 'string' },
  },
  required: ['HOSTNAME', 'PORT', 'ADMIN_API_KEY'],
};

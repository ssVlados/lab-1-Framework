export const envSchema = {
  type: 'object',
  properties: {
    HOSTNAME: { type: 'string' },
    PORT: { type: 'string' },
    NODE_ENV: { type: 'string', enum: ['development', 'production'] },
    ADMIN_API_KEY: { type: 'string' },
    GITHUB_TOKEN: { type: 'string' },
    MONGO_URL: { type: 'string' },
    MONGO_DB_NAME: { type: 'string' },
  },
  required: [
    'HOSTNAME',
    'PORT',
    'ADMIN_API_KEY',
    'GITHUB_TOKEN',
    'MONGO_URL',
    'MONGO_DB_NAME',
  ],
};

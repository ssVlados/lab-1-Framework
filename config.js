import { readFileSync } from 'fs';
import Ajv from 'ajv';

const env = readFileSync('.env', 'utf8').split('\n');

env.forEach((line) => {
  const [key, value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.trim();
  }
});

const ajv = new Ajv();

const envSchema = {
  type: 'object',
  properties: {
    HOSTNAME: { type: 'string' },
    PORT: { type: 'string' },
    NODE_ENV: { type: 'string', enum: ['development', 'production'] },
  },
  required: ['HOSTNAME', 'PORT'],
  additionalProperties: true,
};

const validate = ajv.compile(envSchema);

if (!validate(process.env)) {
  console.error('Invalid environment variables:', ajv.errorsText(validate.errors));
  process.exit(1);
}

// було (CJS):
// module.exports = { HOSTNAME, PORT, NODE_ENV };

// стало (ESM):
export default {
  HOSTNAME: process.env.HOSTNAME,
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV || 'development',
};
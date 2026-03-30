// було (CJS):
// const Ajv = require('ajv');
// module.exports = { validateBody, validateParams, validateQuery };

// стало (ESM):
import Ajv from 'ajv';

const ajv = new Ajv();

const studentBodySchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    grades: {
      type: 'array',
      items: { type: 'number' },
    },
    course: { type: 'number' },
  },
  required: ['name', 'grades', 'course'],
  additionalProperties: false,
};

const studentParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['id'],
};

const studentQuerySchema = {
  type: 'object',
  properties: {
    course: { type: 'string' },
    limit: { type: 'string' },
  },
  additionalProperties: true,
};

const validateBody = ajv.compile(studentBodySchema);
const validateParams = ajv.compile(studentParamsSchema);
const validateQuery = ajv.compile(studentQuerySchema);

export { validateBody, validateParams, validateQuery };
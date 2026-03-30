const Ajv = require('ajv');

const ajv = new Ajv();

// Схема для body (POST/PUT студент)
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

// Схема для params (GET /students/:id)
const studentParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['id'],
};

// Схема для query (?course=2&limit=10)
const studentQuerySchema = {
  type: 'object',
  properties: {
    course: { type: 'string' },
    limit: { type: 'string' },
  },
  additionalProperties: false,
};

const validateBody = ajv.compile(studentBodySchema);
const validateParams = ajv.compile(studentParamsSchema);
const validateQuery = ajv.compile(studentQuerySchema);

module.exports = { validateBody, validateParams, validateQuery };

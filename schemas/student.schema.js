// Замінює AJV компільовані валідатори на декларативні схеми для Fastify
// Схема реєструється через fastify.addSchema() і використовується через $ref
export const studentSchema = {
  $id: 'Student',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    grades: { type: 'array', items: { type: 'number' } },
    course: { type: 'number' },
  },
};

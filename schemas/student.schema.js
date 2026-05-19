export const studentSchema = {
  $id: 'Student',
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    grades: { type: 'array', items: { type: 'number' } },
    course: { type: 'number' },
    email: { type: 'string' },
    image: { type: 'string', nullable: true },
  },
};

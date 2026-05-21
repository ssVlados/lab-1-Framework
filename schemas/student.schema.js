export const studentSchema = {
  $id: 'Student',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    grades: {
      type: 'array',
      items: { type: 'number' },
    },
    course: { type: 'number' },
    email: { type: 'string', nullable: true },
    image: { type: 'string', nullable: true },
  },
};

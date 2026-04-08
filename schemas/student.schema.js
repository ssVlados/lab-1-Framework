// Оновлено схему - додано поля email та image згідно варіанту 4
export const studentSchema = {
  $id: 'Student',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    grades: { type: 'array', items: { type: 'number' } },
    course: { type: 'number' },
    email: { type: 'string' },
    image: { type: 'string', nullable: true },
  },
};
